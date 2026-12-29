import { images, type ImageId, type ImageInfo } from '../content/images'
import { PageTitle, Screen } from '../ui/Layout'
import { Photo } from '../ui/Photo'
import s from './Credits.module.css'

export const Credits = () => (
  <Screen title="קרדיטים לתמונות" narrow>
    <PageTitle title="קרדיטים לתמונות" back={{ to: '/me', label: 'האזור שלי' }}>
      תמונות האווירה באפליקציה ממחישות רעיונות. הן לא צולמו במצלמה ובעדשה שלך, ואינן תמונות בדיקה.
    </PageTitle>
    <ul className={s.list}>
      {(Object.entries(images) as [ImageId, ImageInfo][]).map(([id, x]) => (
        <li key={id}>
          <Photo image={id} sizes="6rem" />
          <div>
            <h2>{x.title}</h2>
            <p>צילום: <bdi>{x.author}</bdi></p>
            <p><a href={x.licenseUrl} target="_blank" rel="noreferrer"><bdi>{x.license}</bdi></a><a href={x.source} target="_blank" rel="noreferrer">למקור</a></p>
            {x.changes && <p>{x.changes}</p>}
          </div>
        </li>
      ))}
    </ul>
  </Screen>
)
