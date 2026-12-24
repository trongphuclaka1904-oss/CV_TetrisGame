import { Icon } from '../components/layout/Icon';

export function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero">
        <div className="home-copy">
          <h1>Trò chơi xếp gạch,<br /><span>điều khiển bằng đôi tay.</span></h1>
          <p>Chơi Tetris theo cách của bạn, bằng webcam hoặc bàn phím.</p>
          <div className="home-actions">
            <a className="button button-primary" href="/play"><Icon name="play" />Chơi ngay</a>
            <a className="button button-quiet" href="/guide"><Icon name="guide" />Hướng dẫn</a>
          </div>
        </div>
        <div className="home-board-art" aria-label="Minh họa bàn game Tetris" role="img">
          <div className="mini-board">
            <i className="tile t1" /><i className="tile t2" /><i className="tile t3" />
            <i className="tile t4" /><i className="tile t5" /><i className="tile t6" />
            <i className="tile t7" /><i className="tile t8" /><i className="tile t9" />
            <i className="tile t10" /><i className="tile t11" />
          </div>
          <div className="floating-piece piece-l"><i /><i /><i /><i /></div>
          <div className="floating-piece piece-t"><i /><i /><i /><i /></div>
        </div>
      </section>
      <section className="home-invitation">
        <div><h2>Sẵn sàng cho lượt chơi đầu tiên?</h2><a href="/play">Bắt đầu chơi <span aria-hidden="true">→</span></a></div>
      </section>
      <section className="feature-grid" aria-label="Tính năng">
        <article className="feature-card"><Icon name="camera" /><h3>Điều khiển tự nhiên</h3><p>Hai bàn tay hoặc bàn phím,<br />bạn chọn cách chơi của mình.</p></article>
        <article className="feature-card"><Icon name="leaderboard" /><h3>Lưu kỷ lục của bạn</h3><p>Đăng nhập để lưu điểm,<br />lịch sử và bảng xếp hạng.</p></article>
        <article className="feature-card"><Icon name="ai-lab" /><h3>Khám phá AI Lab</h3><p>Xem cách camera nhận diện<br />bàn tay và cử chỉ của bạn.</p></article>
      </section>
    </div>
  );
}
