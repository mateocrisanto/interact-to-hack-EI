import { MentorInbox } from '../components/MentorInbox';
import { useEventContent } from '../providers/EventContentProvider';

export default function MentorScreen() {
  const status = useEventContent();
  return <MentorInbox status={status.mode} />;
}
