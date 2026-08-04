import { FaCircleCheck } from 'react-icons/fa6';

export default function ServiceBenefits({ title, items }) {
  return (
    <div className="rounded-2xl border border-[#E8EEF8] bg-white p-5 shadow-sm">
      <h4 className="text-base font-extrabold text-primary-900">{title}</h4>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
            <FaCircleCheck className="mt-0.5 shrink-0 text-accent-500" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
