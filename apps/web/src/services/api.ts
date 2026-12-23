/**
 * Cửa duy nhất để giao diện gọi backend.
 *
 * BẢN TẠM: đang dùng dữ liệu giả lưu trong trình duyệt. Ở V-09, thay dòng export
 * bên dưới bằng các hàm gọi API thật có cùng tên và kiểu, rồi xóa thư mục `dev/`.
 */
export {
  getLeaderboard,
  getMe,
  getMyMatches,
  getProfile,
  getSettings,
  login,
  logout,
  saveMatch,
  updateSettings,
} from '../dev/mockApi';
