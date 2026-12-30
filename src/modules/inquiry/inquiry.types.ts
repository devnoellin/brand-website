/**
 * 行旅預約諮詢抽屜模組領域型別定義。
 */

export type InquirySeason = 'summer' | 'winter'

export interface InquiryFormState {
  guestName: string
  guestEmail: string
  season: InquirySeason
  guestCount: string
  notes: string
}
