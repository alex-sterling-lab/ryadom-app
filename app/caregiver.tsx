import { caregiverId } from '../src/fixtures/support';
import { Gate } from '../src/Gate';
import { CaregiverScreen } from '../src/screens/support/Caregiver';
export default function Caregiver() { return <Gate of="child" profileId={caregiverId}><CaregiverScreen /></Gate>; }
