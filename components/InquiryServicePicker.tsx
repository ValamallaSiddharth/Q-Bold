'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { contactServices } from '@/data/siteData';

export default function InquiryServicePicker({ value, onChange, invalid, buttonRef, label = 'Interested in', placeholder = 'Choose a service', errorId = 'inquiry-service-error', options = contactServices, hideLabel = false }: { value: string; onChange: (value: string) => void; invalid: boolean; buttonRef: React.RefObject<HTMLButtonElement | null>; label?: string; placeholder?: string; errorId?: string; options?: string[]; hideLabel?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const generatedId = useId().replace(/:/g, '');
  const fieldId = errorId === 'inquiry-service-error' ? 'inquiry-service-' + generatedId : errorId;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const openPicker = () => { setActive(Math.max(0, options.indexOf(value))); setOpen(true); };
  const choose = (service: string) => { onChange(service); setOpen(false); buttonRef.current?.focus(); };
  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    const blur = (event: FocusEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', blur);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('focusin', blur); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const list = root.current?.querySelector<HTMLElement>('[role="listbox"]');
    const option = list?.querySelector<HTMLElement>('#' + fieldId + '-option-' + active);
    if (!list || !option) return;
    const top = option.offsetTop;
    if (top < list.scrollTop) list.scrollTop = top;
    else if (top + option.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = top + option.offsetHeight - list.clientHeight;
  }, [active, fieldId, open]);

  return (
    <div ref={root} className="inquiry-service-picker">
      {!hideLabel && <span id={fieldId + '-label'} className="mb-2 block text-sm font-semibold text-dark-brown">{label}</span>}
      <button ref={buttonRef} type="button" role="combobox" aria-labelledby={fieldId + '-label'} aria-expanded={open} aria-controls={fieldId + '-options'} aria-haspopup="listbox" aria-required="true" aria-invalid={invalid} aria-describedby={invalid ? fieldId + '-error' : undefined} aria-activedescendant={open ? fieldId + '-option-' + active : undefined}
        className={'form-input inquiry-service-trigger ' + (open ? 'inquiry-service-open' : '')}
        onClick={() => open ? setOpen(false) : openPicker()}
        onKeyDown={event => {
          if (event.key === 'Escape' && open) { event.preventDefault(); event.stopPropagation(); setOpen(false); }
          else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault(); if (!open) openPicker(); else setActive(i => (i + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length);
          } else if (open && (event.key === 'Home' || event.key === 'End')) { event.preventDefault(); setActive(event.key === 'Home' ? 0 : options.length - 1); }
          else if (open && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); choose(options[active]); }
        }}>
        <span className={value ? '' : 'inquiry-placeholder'}>{value || placeholder}</span>
        <ChevronDown size={16} className={open ? 'rotate-180' : ''} aria-hidden="true"/>
      </button>
      {open && <div id={fieldId + '-options'} role="listbox" aria-labelledby={fieldId + '-label'} className="inquiry-service-options">
        {options.map((service, index) => <button id={fieldId + '-option-' + index} key={service} role="option" aria-selected={value === service} type="button" tabIndex={-1}
          onPointerMove={() => setActive(index)} onMouseDown={event => event.preventDefault()} onClick={() => choose(service)} className={'inquiry-service-option ' + (active === index ? 'is-highlighted' : '') + (value === service ? ' is-selected' : '')}>
          <span>{service}</span>{value === service && <Check size={15} aria-hidden="true"/>}
        </button>)}
      </div>}
      {invalid && <p id={fieldId + '-error'} role="alert" className="mt-1 text-xs font-semibold text-deep-rose">Choose a service.</p>}
    </div>
  );
}

