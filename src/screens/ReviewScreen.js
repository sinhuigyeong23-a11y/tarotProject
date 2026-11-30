import React, { useState, useEffect, useContext } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StatusBar,
  StyleSheet,
  Modal,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import StarBackground from '../components/StarBackground';
import { COLORS, FONTS } from '../styles/common';
import { AuthContext } from '../../App';
import { createReview, toggleLike, getReviews, getRankings } from '../api/api';

export default function ReviewScreen({ navigation, route }) {
  const { token, userName } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState('review');
  const [formOpen, setFormOpen] = useState(false);
  const [fortuneName, setFortuneName] = useState('');
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [rankings, setRankings] = useState([]);
  const [rankingsLoading, setRankingsLoading] = useState(false);

  useEffect(() => {
    if (route.params?.openForm) {
      setFortuneName(route.params.fortuneName || '');
      setFormOpen(true);
    }
    loadReviews();
  }, []);

  useEffect(() => {
    if (activeTab === 'ranking' && rankings.length === 0) {
      loadRankings();
    }
  }, [activeTab]);

  async function loadReviews() {
    setReviewsLoading(true);
    try {
      const data = await getReviews(token);
      setReviews(data || []);
    } catch (e) {
      // 조용히 실패 — 빈 목록 유지
    } finally {
      setReviewsLoading(false);
    }
  }

  async function loadRankings() {
    setRankingsLoading(true);
    try {
      const data = await getRankings(token);
      setRankings(data || []);
    } catch (e) {
      // 조용히 실패
    } finally {
      setRankingsLoading(false);
    }
  }

  async function handleSubmit() {
    if (!fortuneName.trim()) {
      Alert.alert('알림', '운세 종류를 입력해주세요.');
      return;
    }
    if (rating === 0) {
      Alert.alert('알림', '별점을 선택해주세요.');
      return;
    }
    if (!reviewText.trim()) {
      Alert.alert('알림', '후기 내용을 입력해주세요.');
      return;
    }
    setSubmitting(true);
    try {
      const reviewId = await createReview(token, {
        fortuneName: fortuneName.trim(),
        rating,
        text: reviewText.trim(),
      });
      setReviews(prev => [
        {
          id: reviewId,
          userName: userName || '나',
          fortuneName: fortuneName.trim(),
          rating,
          text: reviewText.trim(),
          likesCount: 0,
          liked: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
      closeForm();
      Alert.alert('완료', '후기가 등록되었습니다. ✦');
    } catch (e) {
      Alert.alert('오류', e.message || '후기 등록에 실패했습니다.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleLike(reviewId) {
    try {
      await toggleLike(token, reviewId);
      setReviews(prev =>
        prev.map(r =>
          r.id === reviewId
            ? { ...r, liked: !r.liked, likesCount: r.liked ? r.likesCount - 1 : r.likesCount + 1 }
            : r
        )
      );
    } catch (e) {
      Alert.alert('오류', e.message || '좋아요 처리에 실패했습니다.');
    }
  }

  function closeForm() {
    setFormOpen(false);
    setRating(0);
    setReviewText('');
    setFortuneName('');
  }

  const RANK_MEDALS = ['🥇', '🥈', '🥉'];

  return (
    <StarBackground>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>운세 후기</Text>
      </View>

      {/* 탭 */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'review' && styles.tabActive]}
          onPress={() => setActiveTab('review')}
        >
          <Text style={[styles.tabText, activeTab === 'review' && styles.tabTextActive]}>후기</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'ranking' && styles.tabActive]}
          onPress={() => setActiveTab('ranking')}
        >
          <Text style={[styles.tabText, activeTab === 'ranking' && styles.tabTextActive]}>카드 랭킹</Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'review' ? (
        <>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {reviewsLoading ? (
              <ActivityIndicator color="rgba(181,61,255,0.8)" style={{ paddingVertical: 40 }} />
            ) : reviews.length === 0 ? (
              <Text style={styles.emptyText}>아직 작성된 후기가 없습니다.</Text>
            ) : (
              reviews.map(review => (
                <View key={review.id} style={styles.reviewCard}>
                  <View style={styles.reviewTop}>
                    <View style={styles.userRow}>
                      <View style={styles.userIcon}>
                        <Text style={styles.userIconText}>☽</Text>
                      </View>
                      <View>
                        <Text style={styles.userName}>{review.userName}</Text>
                        <Text style={styles.fortuneLabel}>{review.fortuneName}</Text>
                      </View>
                    </View>
                    <View style={styles.ratingRow}>
                      {[1, 2, 3, 4, 5].map(s => (
                        <Text key={s} style={[styles.ratingStar, { color: s <= review.rating ? '#FFD700' : COLORS.whiteAlpha20 }]}>
                          ★
                        </Text>
                      ))}
                    </View>
                  </View>

                  <Text style={styles.reviewText}>{review.text}</Text>

                  <View style={styles.reviewActions}>
                    <TouchableOpacity
                      style={styles.actionBtn}
                      onPress={() => handleToggleLike(review.id)}
                    >
                      <Text style={[styles.actionIcon, review.liked && styles.likedIcon]}>♥</Text>
                      <Text style={[styles.actionLabel, review.liked && styles.likedLabel]}>{review.likesCount}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </ScrollView>

          <TouchableOpacity style={styles.writeBtn} onPress={() => setFormOpen(true)}>
            <Text style={styles.writeBtnText}>+ 후기 작성</Text>
          </TouchableOpacity>
        </>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {rankingsLoading ? (
            <ActivityIndicator color="rgba(181,61,255,0.8)" style={{ paddingVertical: 40 }} />
          ) : rankings.length === 0 ? (
            <Text style={styles.emptyText}>아직 뽑힌 카드가 없습니다.</Text>
          ) : (
            rankings.map((item) => (
              <View key={item.cardId} style={styles.rankCard}>
                <Text style={styles.rankMedal}>
                  {item.rank <= 3 ? RANK_MEDALS[item.rank - 1] : `${item.rank}위`}
                </Text>
                <View style={styles.rankInfo}>
                  <Text style={styles.rankCardName}>{item.cardName}</Text>
                  <Text style={styles.rankCardId}>{item.cardId}</Text>
                </View>
                <View style={styles.rankCountWrap}>
                  <Text style={styles.rankCount}>{item.drawCount}</Text>
                  <Text style={styles.rankCountLabel}>회</Text>
                </View>
              </View>
            ))
          )}
        </ScrollView>
      )}

      {/* 후기 작성 폼 */}
      <Modal visible={formOpen} transparent animationType="slide" onRequestClose={closeForm}>
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View style={styles.formSheet}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>후기 작성</Text>
              <TouchableOpacity onPress={closeForm}>
                <Text style={styles.formClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.fieldLabel}>운세 종류</Text>
            <TextInput
              style={[styles.textInput, { height: 44, marginBottom: 16 }]}
              placeholder="예) 연애운, 재물운"
              placeholderTextColor={COLORS.whiteAlpha40}
              value={fortuneName}
              onChangeText={setFortuneName}
            />

            <Text style={styles.fieldLabel}>별점</Text>
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map(s => (
                <TouchableOpacity key={s} onPress={() => setRating(s)}>
                  <Text style={[styles.starIcon, { color: s <= rating ? '#FFD700' : COLORS.whiteAlpha40 }]}>
                    ★
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.fieldLabel}>후기 내용</Text>
            <TextInput
              style={styles.textInput}
              multiline
              placeholder="운세는 어떠셨나요?"
              placeholderTextColor={COLORS.whiteAlpha40}
              value={reviewText}
              onChangeText={setReviewText}
              textAlignVertical="top"
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit} disabled={submitting}>
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.submitBtnText}>등록하기</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </StarBackground>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 52,
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    padding: 8,
    marginRight: 8,
  },
  backBtnText: {
    fontSize: 22,
    color: COLORS.white,
  },
  headerTitle: {
    fontFamily: FONTS.gowun,
    fontSize: 22,
    color: COLORS.white,
  },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    padding: 3,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  tabActive: {
    backgroundColor: 'rgba(181,61,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(181,61,255,0.6)',
  },
  tabText: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.whiteAlpha40,
  },
  tabTextActive: {
    color: COLORS.white,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 80,
    gap: 12,
  },
  emptyText: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.whiteAlpha40,
    textAlign: 'center',
    paddingVertical: 24,
  },
  reviewCard: {
    borderWidth: 1,
    borderColor: 'rgba(255,250,250,0.15)',
    borderRadius: 10,
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  reviewTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  userIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(181,61,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(181,61,255,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  userIconText: {
    fontSize: 16,
    color: COLORS.whiteAlpha70,
  },
  userName: {
    fontFamily: FONTS.gowunBold,
    fontSize: 14,
    color: COLORS.white,
    marginBottom: 2,
  },
  fortuneLabel: {
    fontFamily: FONTS.gowun,
    fontSize: 11,
    color: 'rgba(181,61,255,0.8)',
  },
  ratingRow: {
    flexDirection: 'row',
    gap: 2,
  },
  ratingStar: {
    fontSize: 13,
  },
  reviewText: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.whiteAlpha70,
    lineHeight: 22,
    marginBottom: 14,
  },
  reviewActions: {
    flexDirection: 'row',
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
    paddingTop: 12,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
    paddingHorizontal: 4,
  },
  actionIcon: {
    fontSize: 16,
    color: COLORS.whiteAlpha40,
  },
  likedIcon: {
    color: 'rgba(255,80,120,0.9)',
  },
  actionLabel: {
    fontFamily: FONTS.gowun,
    fontSize: 13,
    color: COLORS.whiteAlpha40,
  },
  likedLabel: {
    color: 'rgba(255,80,120,0.9)',
  },
  writeBtn: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    backgroundColor: 'rgba(181,61,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(181,61,255,0.8)',
    borderRadius: 24,
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  writeBtnText: {
    fontFamily: FONTS.gowunBold,
    fontSize: 14,
    color: COLORS.white,
  },
  rankCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,250,250,0.12)',
    borderRadius: 10,
    padding: 14,
    backgroundColor: 'rgba(255,255,255,0.03)',
    gap: 12,
  },
  rankMedal: {
    fontSize: 24,
    width: 36,
    textAlign: 'center',
  },
  rankInfo: {
    flex: 1,
  },
  rankCardName: {
    fontFamily: FONTS.gowunBold,
    fontSize: 15,
    color: COLORS.white,
    marginBottom: 2,
  },
  rankCardId: {
    fontFamily: FONTS.gowun,
    fontSize: 11,
    color: COLORS.whiteAlpha40,
  },
  rankCountWrap: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  rankCount: {
    fontFamily: FONTS.gowunBold,
    fontSize: 20,
    color: 'rgba(181,61,255,0.9)',
  },
  rankCountLabel: {
    fontFamily: FONTS.gowun,
    fontSize: 12,
    color: COLORS.whiteAlpha40,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  formSheet: {
    backgroundColor: '#180235',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(181,61,255,0.5)',
    padding: 24,
    paddingBottom: 40,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  formTitle: {
    fontFamily: FONTS.gowunBold,
    fontSize: 18,
    color: COLORS.white,
  },
  formClose: {
    fontSize: 20,
    color: COLORS.whiteAlpha60,
    padding: 4,
  },
  fieldLabel: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.whiteAlpha70,
    marginBottom: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  starIcon: {
    fontSize: 32,
  },
  textInput: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.white,
    backgroundColor: 'rgba(217,217,217,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255,248,248,0.3)',
    borderRadius: 8,
    padding: 12,
    height: 120,
    marginBottom: 20,
  },
  submitBtn: {
    backgroundColor: 'rgba(181,61,255,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(181,61,255,0.8)',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  submitBtnText: {
    fontFamily: FONTS.gowunBold,
    fontSize: 16,
    color: COLORS.white,
  },
});
