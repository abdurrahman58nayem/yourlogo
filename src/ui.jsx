import React, { useEffect } from 'react';
import { AlertTriangle, Check, X } from 'lucide-react';
export function Modal({children,onClose,wide=false}) {
  useEffect(()=>{const fn=e=>{if(e.key==='Escape')onClose?.()};window.addEventListener('keydown',fn);document.body.classList.add('modal-open');return()=>{window.removeEventListener('keydown',fn);document.body.classList.remove('modal-open')};},[onClose]);
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose?.()}}><section className={`modal-card ${wide?'modal-wide':''}`} role="dialog" aria-modal="true">{children}</section></div>;
}
export function ConfirmModal({title,message,onCancel,onConfirm,confirmLabel='হ্যাঁ, নিশ্চিত করুন'}) {return <Modal onClose={onCancel}><div className="confirm-content"><div className="confirm-icon"><AlertTriangle size={22}/></div><button className="icon-btn close-confirm" onClick={onCancel}><X size={19}/></button><h2>{title}</h2><p>{message}</p><div className="modal-actions"><button className="btn outline" onClick={onCancel}>না, ফিরে যান</button><button className="btn primary" onClick={onConfirm}><Check size={16}/>{confirmLabel}</button></div></div></Modal>}
