import { FaCode } from 'react-icons/fa';
import { technologyStackItems } from '../data/technologyStackData';

const normalize = (value) =>
  String(value || '')
    .toLowerCase()
    .replace(/\.js$/i, '')
    .replace(/[^a-z0-9]+/g, '');

const CATALOG = technologyStackItems.map((item) => ({
  ...item,
  key: normalize(item.name),
}));

/**
 * Map admin tech-name strings → display cards (icon + color when known).
 */
export function resolveTechnologyItems(names = []) {
  const list = Array.isArray(names)
    ? names
    : typeof names === 'string'
      ? names.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

  const seen = new Set();
  const items = [];

  list.forEach((raw) => {
    const name = String(raw || '').trim();
    if (!name) return;
    const key = normalize(name);
    if (!key || seen.has(key)) return;
    seen.add(key);

    const match = CATALOG.find(
      (item) =>
        item.key === key ||
        item.key.includes(key) ||
        key.includes(item.key)
    );

    items.push(
      match
        ? { ...match, name }
        : { name, icon: FaCode, color: '#0c2e8a' }
    );
  });

  return items;
}

/**
 * Unique tech names from one or more services (active + related).
 */
export function collectServiceTechnologies(services = []) {
  const names = [];
  (services || []).forEach((service) => {
    const techs = service?.technologies;
    if (Array.isArray(techs)) names.push(...techs);
    else if (typeof techs === 'string' && techs.trim()) {
      names.push(...techs.split(',').map((s) => s.trim()).filter(Boolean));
    }
  });
  return resolveTechnologyItems(names);
}
