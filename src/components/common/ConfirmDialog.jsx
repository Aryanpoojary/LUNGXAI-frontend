import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
export function ConfirmDialog({ open, onOpenChange, title, description, confirmLabel = 'Delete', onConfirm, loading }) {
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      testId="confirm-dialog"
      icon={
        <span className="grid size-10 place-items-center rounded-xl bg-danger/10 text-danger">
          <Trash2 />
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)} data-testid="confirm-dialog-cancel">
            Cancel
          </Button>
          <Button variant="danger" onClick={onConfirm} loading={loading} data-testid="confirm-dialog-confirm">
            {confirmLabel}
          </Button>
        </>
      }
    />
  );
}
