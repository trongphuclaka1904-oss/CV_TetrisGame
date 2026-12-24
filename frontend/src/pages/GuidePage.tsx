import { Icon } from '../components/layout/Icon';

const keyboard = [['←  →  /  A  D', 'Di chuyển sang trái hoặc phải'], ['↑  /  W', 'Xoay khối'],
  ['↓  /  S', 'Rơi nhanh'], ['Space', 'Thả khối xuống đáy'], ['P', 'Tạm dừng hoặc tiếp tục']];

export function GuidePage() {
  return (
    <div className="page-stack guide-page">
      <section className="page-intro"><h1>Hướng dẫn chơi</h1><p>Bắt đầu nhanh và chọn cách điều khiển phù hợp với bạn.</p></section>
      <section className="guide-steps" aria-label="Các bước bắt đầu">
        <article><span className="step-number">01</span><Icon name="profile" /><h2>Đăng nhập</h2><p>Lưu điểm và xem lại lịch sử trận đấu.</p></article>
        <article><span className="step-number">02</span><Icon name="camera" /><h2>Kiểm tra camera</h2><p>Cho phép camera hoặc chọn bàn phím dự phòng.</p></article>
        <article><span className="step-number">03</span><Icon name="play" /><h2>Bắt đầu chơi</h2><p>Điều khiển khối và hoàn thành các hàng.</p></article>
      </section>
      <section className="guide-control-grid">
        <article className="surface-card guide-control-card"><div className="section-heading"><Icon name="guide" /><div><h2>Tay trái · chọn hướng</h2><p>Chọn một trong ba ô để đổi hướng khối đang rơi.</p></div></div>
          <div className="orientation-list">{[1, 2, 3].map((number) => <div className="orientation-row" key={number}><span className="orientation-shape" aria-hidden="true">{number === 1 ? '┗' : number === 2 ? '┳' : '┛'}</span><strong>Hướng {number}</strong><span>{number} ngón</span></div>)}</div>
          <p className="guide-note">Mở bàn tay trái để đưa khối và ba ô về hướng ban đầu.</p>
        </article>
        <article className="surface-card guide-control-card"><div className="section-heading"><Icon name="play" /><div><h2>Tay phải · điều khiển</h2><p>Di chuyển theo cử chỉ, hoặc dùng bàn phím.</p></div></div>
          <div className="gesture-list"><div><span className="gesture-symbol">←</span><span><b>Ngón trỏ nghiêng trái</b><small>Di chuyển sang trái</small></span></div><div><span className="gesture-symbol">→</span><span><b>Ngón trỏ nghiêng phải</b><small>Di chuyển sang phải</small></span></div><div><span className="gesture-symbol">●</span><span><b>Nắm tay</b><small>Rơi nhanh</small></span></div><div><span className="gesture-symbol">✋</span><span><b>Mở bàn tay</b><small>Dừng di chuyển ngang</small></span></div></div>
        </article>
      </section>
      <section className="surface-card keyboard-card"><div className="section-heading"><Icon name="keyboard" /><div><h2>Điều khiển bằng bàn phím</h2><p>Các phím dự phòng khi camera không sẵn sàng.</p></div></div>
        <div className="keyboard-grid">{keyboard.map(([keys, action]) => <div className="keyboard-row" key={keys}><kbd>{keys}</kbd><span>{action}</span></div>)}</div>
      </section>
      <aside className="notice-card"><Icon name="camera" /><p>Mỗi khối mới cần mở tay để nhận điều khiển. Nếu không thấy cả hai tay trong 0,8 giây, trận đấu sẽ tạm dừng và tiếp tục đếm ngược khi thấy tay trở lại.</p></aside>
    </div>
  );
}
