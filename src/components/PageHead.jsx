import { ArrowLeft } from 'lucide-react';
export default function PageHead({ eyebrow, title, onBack }) {
  return (
    <header className="pagehead">
      {onBack && <button className="back" aria-label="Go back" onClick={onBack}><ArrowLeft size={22} /></button>}
      <div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1></div>
    </header>
  );
}
