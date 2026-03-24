import { loyaltyStyles as styles } from "./styles";

interface ConfirmModalProps {
  open: boolean;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({ open, message, onConfirm, onCancel }: ConfirmModalProps) {
  if (!open) return null;

  return (
    <div style={styles.overlay}>
      <div style={{ ...styles.modal, maxWidth: 400 }}>
        <p style={{ margin: "0 0 24px", fontSize: 15, color: "#374151" }}>{message}</p>
        <div style={styles.modalFooter}>
          <button onClick={onCancel} style={styles.btnSecondary}>Hủy</button>
          <button onClick={onConfirm} style={{ ...styles.btnPrimary, background: "#ef4444" }}>Xóa</button>
        </div>
      </div>
    </div>
  );
}
