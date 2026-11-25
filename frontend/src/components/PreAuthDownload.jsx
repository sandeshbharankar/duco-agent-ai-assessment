import { FileDown } from 'lucide-react'; import { letterUrl } from '../services/api';
export default function PreAuthDownload({ letter }) { if (!letter) return null; return <a className="button secondary" href={letterUrl(letter.id)} aria-label="Download preauthorization draft PDF"><FileDown size={17} aria-hidden="true"/> Download preauthorization draft</a>; }
