import { FileDown } from 'lucide-react'; import { letterUrl } from '../services/api';
export default function PreAuthDownload({ letter }) { if (!letter) return null; return <a className="button secondary" href={letterUrl(letter.id)}><FileDown size={17}/> Download preauthorization draft</a>; }
