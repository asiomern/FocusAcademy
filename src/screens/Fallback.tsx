import { Button } from '../ui/Button'
import { PageTitle, Screen } from '../ui/Layout'

export const NotFound = () => (
  <Screen title="הדף לא נמצא" narrow>
    <PageTitle title="הדף לא נמצא">הכתובת שגויה, או שהדף הועבר.</PageTitle>
    <Button to="/">למסך הבית</Button>
  </Screen>
)

export const CrashScreen = () => (
  <Screen title="משהו השתבש" narrow>
    <PageTitle title="המסך לא נטען">טעינה מחדש פותרת את זה ברוב המקרים. ההתקדמות שלך שמורה במכשיר.</PageTitle>
    <Button icon="reset" onClick={() => window.location.assign(import.meta.env.BASE_URL)}>טעינה מחדש</Button>
  </Screen>
)
