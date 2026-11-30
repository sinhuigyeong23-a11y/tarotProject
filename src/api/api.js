import { BASE_URL } from '../config';

async function request(endpoint, options = {}) {
  let response;
  try {
    response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
  } catch {
    const err = new Error('서버에 연결할 수 없습니다');
    err.isNetworkError = true;
    throw err;
  }
  const json = await response.json().catch(() => ({}));
  if (json.code === 'S01' || json.code === 'S02') return json.data;
  throw new Error(json.message || '서버 오류가 발생했습니다');
}

export function login(username, password) {
  return request('/users/auth/signin', {
    method: 'POST',
    body: JSON.stringify({ userName: username, userPw: password }),
  });
}

export function signup({ name, birthdate, birthtime, username, password }) {
  return request('/users/auth/signup', {
    method: 'POST',
    body: JSON.stringify({
      userName: username,
      userPw: password,
      name,
      birthDay: birthdate,
      birthTime: birthtime || '0000',
    }),
  });
}

export function checkUsername(username) {
  if (!username || username.trim().length < 4) {
    return Promise.reject(new Error('아이디는 4자 이상 입력해주세요'));
  }
  return Promise.resolve();
}

export function getCardsForFortune(token, fortuneCategory) {
  return request(`/tarot/cards/${fortuneCategory}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function drawTarot(token, fortuneCategory, cardId) {
  return request('/tarot/draw', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fortuneCategory, cardId }),
  });
}

export function getReviews(token) {
  return request('/reviews', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getMyReviews(token) {
  return request('/reviews/my', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getRankings(token) {
  return request('/rankings/cards', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function getFortuneRankings(token) {
  return request('/rankings/fortunes', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function createReview(token, { fortuneName, rating, text }) {
  return request('/reviews', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ fortuneName, rating, text }),
  });
}

export function toggleLike(token, reviewId) {
  return request(`/reviews/${reviewId}/likes`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  });
}

export function updateProfile(token, { name, birthDay, birthTime }) {
  return request('/users/me', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name, birthDay, birthTime }),
  });
}
