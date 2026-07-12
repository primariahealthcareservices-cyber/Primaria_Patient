// frontend/src/pages/staff/components/PlaceholderTab.jsx
import './PlaceholderTab.css';

const PlaceholderTab = ({ title, body }) => (
  <div className="placeholder-tab-wrap">
    <div className="placeholder-card">
      <div className="placeholder-icon">🚧</div>
      <h3>{title}</h3>
      <p>{body}</p>
    </div>
  </div>
);

export default PlaceholderTab;