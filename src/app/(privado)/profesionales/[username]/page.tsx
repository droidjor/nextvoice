import ProfileScreen from "./ProfileScreen";

export const metadata = { title: "Perfil profesional · NextVoice", robots: { index: false } };

export default async function ProfessionalPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  return <ProfileScreen username={username} />;
}
