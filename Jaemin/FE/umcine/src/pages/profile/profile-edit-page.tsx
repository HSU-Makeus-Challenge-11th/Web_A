import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useUpdateMeMutation } from "@/hooks/use-update-me-mutation";
import type { MemberInfo } from "@/api/members/me";
import { MemberInfoState } from "./member-info-state";
import { checkNicknameDuplicate } from "@/api/members/check-nickname-duplicate";
import "./profile.css";

export function ProfileEditPage() {
  return <MemberInfoState>{(member) => <ProfileEditForm member={member} />}</MemberInfoState>;
}

function ProfileEditForm({ member: profile }: { member: MemberInfo }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nickname: profile.nickname });
  const [image, setImage] = useState("");
  const [checkedNickname, setCheckedNickname] = useState(profile.nickname);
  const [isChecking, setIsChecking] = useState(false);
  const [message, setMessage] = useState("");
  const updateMeMutation = useUpdateMeMutation();
  const nickname = form.nickname.trim();
  const canSubmit = nickname.length >= 2 && nickname.length <= 12;

  const handleSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit || updateMeMutation.isPending) return;
    if (isChecking || checkedNickname !== nickname) return;

    updateMeMutation.mutate({ nickname }, { onSuccess: () => void navigate({ to: "/mypage" }) });
  };

  async function checkNickname() {
    if (!canSubmit || isChecking) return;
    setIsChecking(true);
    setMessage("");
    try {
      const response = await checkNicknameDuplicate(nickname.trim());
      setCheckedNickname(response.available ? nickname.trim() : "");
      setMessage(response.available ? "사용할 수 있는 닉네임이에요." : "이미 사용 중인 닉네임이에요.");
    } catch {
      setMessage("중복 확인에 실패했어요. 회원 서버가 실행 중인지 확인해 주세요.");
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <main className="profile-page profile-edit-page">
      <form className="profile-edit-form" onSubmit={handleSubmit}>
        <div className="profile-heading">
          <div><h1>내 정보 수정</h1><p>닉네임을 변경할 수 있어요. 프로필 이미지는 미리보기만 지원해요.</p></div>
          <button type="submit" className="profile-primary" disabled={!canSubmit || isChecking || updateMeMutation.isPending || checkedNickname !== nickname.trim()}>{updateMeMutation.isPending ? "저장 중" : "저장"}</button>
        </div>
        <div className="profile-edit-grid">
          <div className="profile-image-picker">
            <label className="profile-image-label" htmlFor="profile-image">
              <span className="profile-avatar"><img src={image || "/icons/movie-icons/person.svg"} alt="프로필" className={image ? "uploaded-avatar" : ""} /></span>
              <span className="profile-pencil"><img src="/icons/movie-icons/edit.svg" alt="이미지 변경" /></span>
            </label>
            <input id="profile-image" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
                setMessage("PNG, JPG, WebP 이미지를 최대 5MB까지 선택해 주세요.");
                event.target.value = "";
                return;
              }
              const reader = new FileReader();
              reader.onload = () => { setImage(String(reader.result)); setMessage(""); };
              reader.onerror = () => setMessage("이미지를 읽지 못했어요. 다시 선택해 주세요.");
              reader.readAsDataURL(file);
            }} />
            <strong>프로필 이미지</strong><small>미리보기 전용 · 최대 5MB · 서버 저장 미지원</small>
          </div>
          <div className="profile-edit-fields">
            <label htmlFor="profile-nickname">닉네임</label>
            <div className="profile-nickname-row">
              <input id="profile-nickname" value={form.nickname} disabled={isChecking || updateMeMutation.isPending} onChange={(event) => { setForm({ nickname: event.target.value }); setCheckedNickname(event.target.value.trim() === profile.nickname ? profile.nickname : ""); setMessage(""); }} />
              <button type="button" onClick={checkNickname} disabled={!canSubmit || isChecking || updateMeMutation.isPending || nickname.trim() === profile.nickname}>{isChecking ? "확인 중" : "중복 확인"}</button>
            </div>
            {!canSubmit && <p className="profile-error">닉네임은 2~12자로 입력해 주세요.</p>}
            <label htmlFor="profile-email">이메일</label>
            <input id="profile-email" type="email" value={profile.email} readOnly />
            {message && <p role="status" className="profile-message">{message}</p>}
          </div>
        </div>
        <div className="profile-withdraw">
          <div><strong>회원 탈퇴</strong><p>탈퇴하면 작성한 평점, 후기와 즐겨찾기가 모두 삭제되며 복구할 수 없습니다.</p></div>
          <button type="button" onClick={() => setMessage("회원 탈퇴 API는 아직 연결되지 않았어요.")}>회원 탈퇴</button>
        </div>
      </form>
    </main>
  );
}
