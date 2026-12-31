"""Kiểm thử phần Topic 8. Dùng ảnh tự vẽ nên không cần tải dữ liệu.

    python -m unittest ml.unit_tests
"""

import json
import tempfile
import unittest
from pathlib import Path

import cv2
import numpy as np

from ml.dataset import discover, hand_id, read_image
from ml.feature_schema import FEATURE_COUNT, FEATURE_VERSION
from ml.features import extract_features
from ml.inference import UNKNOWN, RPSClassifier, frame_box
from ml.landmarks import normalize
from ml.preprocess import crop, find_hand, hand_image, has_plain_background, whole_frame
from ml.train import build_svm, vary
from ml.train_landmarks import EXAMPLES_FILE, MODEL_FILE, combined_shapes, compare, examples, export, fit, load

SKIN = (110, 150, 205)


def draw_hand(shape="paper", center=(150, 150), size=1.0, skin=SKIN, background=250):
    """Bàn tay đơn giản trên nền trơn, cẳng tay đi vào từ mép dưới."""
    image = np.full((300, 300, 3), background, np.uint8)
    x, y = center
    palm = int(34 * size)
    cv2.rectangle(image, (x - int(20 * size), y), (x + int(20 * size), 300), skin, -1)
    cv2.circle(image, (x, y), palm, skin, -1)
    angles = {"paper": (-50, -20, 0, 20, 45), "scissors": (-14, 14), "rock": ()}[shape]
    for angle in np.radians(angles):
        tip = (int(x + np.sin(angle) * 92 * size), int(y - np.cos(angle) * 92 * size))
        cv2.line(image, (x, y), tip, skin, int(15 * size))
    return image


class PreprocessTests(unittest.TestCase):
    def test_hand_is_centered_wherever_it_was(self):
        reference = extract_features(hand_image(draw_hand()))
        for center, size in (((90, 120), 1.0), ((205, 130), 1.0), ((150, 160), 0.7)):
            with self.subTest(center=center, size=size):
                moved = extract_features(hand_image(draw_hand(center=center, size=size)))
                similarity = reference @ moved / np.linalg.norm(reference) / np.linalg.norm(moved)
                self.assertGreater(similarity, 0.85)

    def test_forearm_is_left_out(self):
        _, top, side = find_hand(draw_hand(center=(150, 110), size=0.7))
        self.assertLess(top + side, 230)

    def test_box_may_reach_outside_the_photo(self):
        for box in ((-60, -80, 200), (200, 220, 150), (-10, -10, 400)):
            with self.subTest(box=box):
                self.assertEqual(crop(draw_hand(), box).shape, (128, 128, 3))

    def test_background_decides_how_the_hand_is_found(self):
        photo = draw_hand()
        self.assertTrue(has_plain_background(photo))
        noise = np.random.default_rng(0).integers(0, 255, (300, 400, 3), dtype=np.uint8)
        self.assertFalse(has_plain_background(noise))
        self.assertEqual(whole_frame(noise), (50, 0, 300))

    def test_empty_photo_does_not_crash(self):
        blank = np.full((240, 320, 3), 255, np.uint8)
        self.assertEqual(find_hand(blank), whole_frame(blank))
        with self.assertRaises(ValueError):
            hand_image(np.empty((0, 0, 3), np.uint8))


class FeatureTests(unittest.TestCase):
    def test_vector_matches_the_schema(self):
        features = extract_features(draw_hand())
        self.assertEqual(features.shape, (FEATURE_COUNT,))
        self.assertTrue(np.isfinite(features).all())

    def test_skin_color_and_brightness_barely_matter(self):
        light = extract_features(hand_image(draw_hand(skin=(190, 205, 235))))
        dark = extract_features(hand_image(draw_hand(skin=(40, 60, 95))))
        rock = extract_features(hand_image(draw_hand("rock")))
        self.assertLess(np.linalg.norm(light - dark), 0.5 * np.linalg.norm(light - rock))

    def test_blank_picture_gives_zeros(self):
        self.assertFalse(extract_features(np.full((64, 64), 128, np.uint8)).any())


class DatasetTests(unittest.TestCase):
    def test_photos_of_one_hand_share_an_id(self):
        same = {hand_id(Path(name)) for name in ("rock05ck01-000.png", "paper05-119.png", "testscissors05-01.png")}
        self.assertEqual(same, {"hand-05"})
        self.assertNotEqual(hand_id(Path("fist-ab12.jpg")), hand_id(Path("fist-cd34.jpg")))

    def test_reads_folders_with_vietnamese_names(self):
        with tempfile.TemporaryDirectory(prefix="ảnh tay ") as root:
            folder = Path(root) / "train" / "rock"
            folder.mkdir(parents=True)
            cv2.imencode(".png", draw_hand("rock"))[1].tofile(folder / "rock01-000.png")
            (folder / "ghi chú.txt").write_text("không phải ảnh", encoding="utf-8")
            samples = discover(root, "train")
            self.assertEqual([(sample.label, sample.hand) for sample in samples], [("rock", "hand-01")])
            self.assertEqual(read_image(samples[0].path).shape, (300, 300, 3))
            with self.assertRaises(FileNotFoundError):
                discover(root, "test")


class ClassifierTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        from sklearn.calibration import CalibratedClassifierCV

        rng = np.random.default_rng(1)
        labels = np.repeat(["paper", "rock", "scissors"], 90)
        pictures = [vary(draw_hand(label), find_hand(draw_hand(label)), rng) for label in labels]
        model = CalibratedClassifierCV(build_svm(), cv=3, ensemble=False)
        model.fit(np.stack([extract_features(picture) for picture in pictures]), labels)
        cls.folder = tempfile.TemporaryDirectory()
        cls.path = Path(cls.folder.name) / "model.joblib"
        import joblib

        joblib.dump({"feature_version": FEATURE_VERSION, "model": model}, cls.path)
        cls.classifier = RPSClassifier(cls.path)

    @classmethod
    def tearDownClass(cls):
        cls.folder.cleanup()

    def test_recognizes_every_shape(self):
        for shape in ("paper", "rock", "scissors"):
            with self.subTest(shape=shape):
                label, confidence = self.classifier.predict(draw_hand(shape, center=(120, 140), size=0.8))
                self.assertEqual(label, shape)
                self.assertLessEqual(confidence, 1)

    def test_unsure_answer_is_reported_as_unknown(self):
        self.assertEqual(self.classifier.decide(np.array([0.4, 0.35, 0.25]))[0], UNKNOWN)

    def test_missing_or_old_model_is_explained(self):
        import joblib

        with self.assertRaisesRegex(FileNotFoundError, "ml.train"):
            RPSClassifier("khong-co.joblib")
        old = Path(self.folder.name) / "old.joblib"
        joblib.dump({"feature_version": "rps-hsv-mask-v1", "model": None}, old)
        with self.assertRaisesRegex(ValueError, "phiên bản"):
            RPSClassifier(old)

    def test_webcam_frame_stays_inside_the_picture(self):
        for width, height in ((640, 480), (1280, 720), (320, 240)):
            x, y, side = frame_box(width, height)
            self.assertTrue(x > width * 0.4 and y > 0 and x + side < width and y + side < height)


class HandShapeTests(unittest.TestCase):
    """Mô hình nhận dáng tay của game."""

    @classmethod
    def setUpClass(cls):
        cls.saved = json.loads(MODEL_FILE.read_text(encoding="utf-8"))

    def test_only_the_shape_matters(self):
        points, _, _ = load("val")
        points = points[:50]
        turn = np.radians(70)
        rotation = np.array([[np.cos(turn), -np.sin(turn)], [np.sin(turn), np.cos(turn)]])
        moved = (points * [-1, 1]) @ rotation.T * 3 + [5, -2]
        np.testing.assert_allclose(normalize(moved), normalize(points), atol=1e-6)

    def test_combined_way_beats_rules_on_people_never_seen(self):
        for split, result in compare(self.saved).items():
            if split == "browser_rotated":
                continue
            with self.subTest(split=split):
                rules, combined = result["rules"], result["combined"]
                self.assertGreater(combined["average"], rules["average"] + 2)
                self.assertLess(combined["wrong_command_on_other_poses"], rules["wrong_command_on_other_poses"] / 5)

    def test_game_uses_the_model_that_training_produces(self):
        points, _, _ = load("test")
        trained = combined_shapes(export(fit()), points)
        self.assertGreater(np.mean(trained == combined_shapes(self.saved, points)), 0.998)

    def test_examples_for_the_game_tests_are_up_to_date(self):
        saved = json.loads(EXAMPLES_FILE.read_text(encoding="utf-8"))
        self.assertEqual([item["combined"] for item in saved], [item["combined"] for item in examples(self.saved)])


if __name__ == "__main__":
    unittest.main()
