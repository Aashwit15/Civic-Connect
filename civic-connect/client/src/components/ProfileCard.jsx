import UserDetails from './UserDetails';

function ProfileCard({ name }) {
  return (
    <div>
      <h2>My Profile</h2>

      <UserDetails name={name} />
    </div>
  );
}

export default ProfileCard;