type Kind = "accept" | "delete" | "cancel" | "send";
type Text = { title: string; detail: string; action: string; busyAction: string; danger?: boolean };

export const ask: Record<Kind, (name: string) => Text> = {
  accept: (name) => ({
    title: `${name}님의 친구 요청을 수락할까요?`,
    detail: "서로 친구가 되고, 함께 있는 워크스페이스를 볼 수 있어요",
    action: "수락",
    busyAction: "수락하는 중",
  }),
  delete: (name) => ({
    title: `${name}님의 친구 요청을 삭제할까요?`,
    detail: "상대에게 알리지 않아요",
    action: "삭제",
    busyAction: "삭제하는 중",
    danger: true,
  }),
  cancel: (name) => ({
    title: `${name}님에게 보낸 친구 요청을 취소할까요?`,
    detail: "상대에게 알리지 않아요",
    action: "요청 취소",
    busyAction: "취소하는 중",
    danger: true,
  }),
  send: (name) => ({
    title: `${name}님에게 친구 요청을 보낼까요?`,
    detail: "수락하면 서로 친구가 돼요",
    action: "요청 보내기",
    busyAction: "보내는 중",
  }),
};

export const done: Record<Kind, (name: string) => string> = {
  accept: (name) => `${name}님과 친구가 되었어요`,
  delete: () => "친구 요청을 삭제했어요",
  cancel: () => "친구 요청을 취소했어요",
  send: (name) => `${name}님에게 친구 요청을 보냈어요`,
};
