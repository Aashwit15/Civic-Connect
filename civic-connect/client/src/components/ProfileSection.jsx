import ProfileCard from './ProfileCard';

function ProfileSection({ name }) {
  return (
    <div>
      <ProfileCard name={name} />
    </div>
  );
}

export default ProfileSection;