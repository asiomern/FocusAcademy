import { Icon } from './Icon'
import s from './SoonTag.module.css'

/** Marks something that is planned and not open yet. Always used on elements that are not links or buttons. */
export const SoonTag = () => <span className={s.tag}><Icon name="soon" size={14} />בהכנה</span>
