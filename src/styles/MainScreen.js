import { StyleSheet } from 'react-native';
import { COLORS, FONTS } from './common';

// 메인 화면: 모든 요소를 가운데 한 줄(column)로 정렬.
// 넓은 화면(웹)에서는 최대 폭 480px로 가운데 고정, 폰에서는 화면 폭에 맞춰짐.
export default StyleSheet.create({
  page: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  column: {
    width: '100%',
    maxWidth: 480,
  },

  // 타이틀
  headerArea: {
    alignItems: 'center',
    marginBottom: 28,
  },
  titleEng: {
    fontFamily: FONTS.fuggles,
    fontSize: 26,
    color: COLORS.whiteAlpha60,
    marginBottom: 4,
  },
  titleKor: {
    fontFamily: FONTS.gowun,
    fontSize: 52,
    lineHeight: 64,
    color: COLORS.white,
    textAlign: 'center',
    textShadowColor: 'rgba(181,61,255,0.55)',
    textShadowRadius: 18,
  },
  titleDivider: {
    width: 40,
    height: 2,
    borderRadius: 1,
    backgroundColor: COLORS.purple,
    marginTop: 16,
    opacity: 0.8,
  },

  // 카드 박스
  cardSectionBg: {
    paddingVertical: 28,
    paddingHorizontal: 24,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(177,75,255,0.35)',
    borderRadius: 20,
    alignItems: 'center',
  },
  decorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    marginBottom: 16,
  },
  decorLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.whiteAlpha20,
  },
  decorText: {
    fontFamily: FONTS.fuggles,
    fontSize: 20,
    color: COLORS.whiteAlpha50,
    marginHorizontal: 12,
  },
  sectionTitle: {
    fontFamily: FONTS.gowun,
    fontSize: 26,
    lineHeight: 38,
    color: '#D9B8FF',
    textAlign: 'center',
  },

  // 미리보기 카드
  previewCardsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 14,
    marginTop: 24,
  },
  previewCardWrap: {
    alignItems: 'center',
    gap: 10,
  },
  previewCardLabel: {
    fontFamily: FONTS.gowun,
    fontSize: 14,
    color: COLORS.whiteAlpha70,
  },

  // 해시태그 칩
  hashtagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 22,
  },
  hashtagChip: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: 'rgba(181,61,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(181,61,255,0.3)',
  },
  hashtagText: {
    fontFamily: FONTS.gowun,
    fontSize: 13,
    color: '#C9A8FF',
  },

  // 버튼
  ctaButton: {
    alignSelf: 'stretch',
    marginTop: 26,
    borderRadius: 14,
    overflow: 'hidden',
  },
  ctaButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 17,
    paddingHorizontal: 20,
    gap: 10,
  },
  ctaButtonText: {
    fontFamily: FONTS.gowunBold,
    fontSize: 18,
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  ctaArrow: {
    color: COLORS.white,
    fontSize: 18,
  },
});
