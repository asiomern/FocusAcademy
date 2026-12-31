import { images, type ImageId } from '../content/images'
import { PageTitle, Screen, Section } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import s from './Credits.module.css'

const all = Object.entries(images) as [ImageId, (typeof images)[ImageId]][]

export const Credits = () => (
  <Screen title="קרדיטים לתמונות">
    <PageTitle title="קרדיטים לתמונות" back={{ to: '/me', label: 'האזור שלי' }}>
      באפליקציה יש איורים, שממחישים רעיונות, ותצלומים אמיתיים של הציוד. שום תמונה כאן לא צולמה במצלמה ובעדשה שלך, ואף אחת אינה תמונת בדיקה.
    </PageTitle>
    <Section title="תצלומי הציוד">
      <ul className={s.list}>
        {all.map(([id, { title, photo: x }]) => x && (
          <li key={id}>
            <Photo image={id} sizes="6rem" />
            <div>
              <h3>{title}</h3>
              <p>צילום: <bdi>{x.author}</bdi></p>
              <p><a href={x.licenseUrl} target="_blank" rel="noreferrer"><bdi>{x.license}</bdi></a><a href={x.source} target="_blank" rel="noreferrer">למקור</a></p>
              {x.changes && <p>{x.changes}</p>}
            </div>
          </li>
        ))}
      </ul>
    </Section>
    <Section title="האיורים">
      <p className={s.about}>איורים שנוצרו באמצעות AI עבור Focus Academy. הם לא צולמו במצלמה, ואינם מראים תוצאה אופטית מדודה.</p>
      <ul className={s.grid}>{all.map(([id, x]) => !x.photo && <li key={id}><Photo image={id} ratio="3 / 2" sizes="(min-width: 56rem) 11rem, 45vw" /><span>{x.title}</span></li>)}</ul>
    </Section>
  </Screen>
)
