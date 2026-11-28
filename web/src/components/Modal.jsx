export default function Modal({ title, onClose, children }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal card" role="dialog" onClick={(event) => event.stopPropagation()}>
        <div className="modal-header">
          <h2 className="section-title">{title}</h2>
          <button className="ghost" onClick={onClose}>
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
