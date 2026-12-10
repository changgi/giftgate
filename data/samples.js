/*!
 * samples.js — 표본 금품등 수수 대장 (가상 인물·가상 금액).
 *
 * SAMPLE_BAD   : 여덟 신호에 걸리는 자리가 섞인 대장
 * SAMPLE_CLEAN : 기준 안에서 처리한 대장
 * 모든 이름·기관은 가상이며 실제 인물과 관계없다.
 */

export const SAMPLE_BAD_KO = `번호,받은날,제공자,관계,품목,가액,전달,목적,신고,반환,비고
G-01,2026-09-08,○○건설 김상무,직무관련자 · 직접 이해관계,선물,120000,직접,사교·의례,아니오,아니오,발주처 담당
G-02,2026-09-09,○○건설 김상무,직무관련자 · 직접 이해관계,축의금,50000,배우자,사교·의례,예,예,결혼식 참석 후 신고·반환
G-03,2026-09-10,지역농협 조합장,직무관련자 · 일반,농수산물·가공품,280000,택배,사교·의례,아니오,아니오,추석 선물
G-04,2026-11-03,협회 사무국장,직무관련자 · 일반,농수산물·가공품,220000,직접,사교·의례,아니오,아니오,명절 아닌 날
G-05,2026-10-21,○○상사 박과장,직무관련자 · 일반,물품·용역상품권,50000,직접,원활한 직무수행,아니오,아니오,업무 협의 기념품
G-06,2026-10-22,○○상사 박과장,직무관련자 · 일반,음식물,65000,직접,원활한 직무수행,아니오,아니오,같은 날 저녁 식사
G-07,2026-12-01,후원회 이사,사적 친분 · 직무 무관,선물,180000,직접,사교·의례,아니오,아니오,오랜 지인
G-08,2026-12-02,○○물산 대표,직무관련자 · 직접 이해관계,금액상품권·기프티콘,30000,두고 감,사교·의례,아니오,아니오,책상 위에 두고 감
G-09,2026-12-03,○○물산 대표,직무관련자 · 직접 이해관계,현금·유가증권,1200000,직접,기타,아니오,아니오,봉투
G-10,2026-06-11,○○대학 총장,직무관련 공무원·임직원,선물,40000,직접,원활한 직무수행,아니오,아니오,공동 행사 기념품
G-11,2026-06-12,○○대학 총장,직무관련 공무원·임직원,음식물,30000,직접,사교·의례,아니오,아니오,오찬
G-12,2026-06-12,○○대학 총장,직무관련 공무원·임직원,화환·조화,150000,직접,사교·의례,아니오,아니오,개원 축하
G-13,2026-12-04,○○물산 대표,직무관련자 · 직접 이해관계,현금·유가증권,2000000,직접,기타,아니오,아니오,두 번째 봉투`;

export const SAMPLE_CLEAN_KO = `번호,받은날,제공자,관계,품목,가액,전달,목적,신고,반환,비고
C-01,2026-09-05,지역농협 조합장,직무관련자 · 일반,농수산물·가공품,150000,택배,사교·의례,아니오,아니오,추석 선물 한도 이내
C-02,2026-10-14,한국기록학회,직무관련자 · 일반,음식물,45000,직접,사교·의례,아니오,아니오,학회 오찬
C-03,2026-11-02,동료 공무원,사적 친분 · 직무 무관,선물,30000,직접,사교·의례,아니오,아니오,생일 선물
C-04,2026-11-20,모친,친족,현금·유가증권,300000,직접,부조,아니오,아니오,친족 제공
C-05,2026-12-05,○○대학 산학협력단,직무관련 공무원·임직원,선물,40000,직접,원활한 직무수행,아니오,아니오,공동 행사 기념품
C-06,2026-12-06,○○대학 산학협력단,직무관련 공무원·임직원,음식물,20000,직접,사교·의례,아니오,아니오,간담회
C-07,2026-11-30,△△협회,직무관련자 · 일반,축의금,50000,직접,사교·의례,아니오,아니오,직원 결혼
C-08,2026-12-10,사적 지인,사적 친분 · 직무 무관,선물,60000,직접,사교·의례,아니오,아니오,연말 인사`;

export const SAMPLE_BAD_EN = `No,Received date,Giver,Relationship,Item,Value,Method,Purpose,Reported,Returned,Note
G-01,2026-09-08,Kim of Hanul Construction,Job-related · direct interest,Gift,120000,In person,Courtesy,N,N,Contract counterpart
G-02,2026-09-09,Kim of Hanul Construction,Job-related · direct interest,Wedding money,50000,Spouse,Courtesy,Y,Y,Reported and returned after the wedding
G-03,2026-09-10,Chair of the local agricultural co-op,Job-related · general,Agricultural product,280000,Delivery,Courtesy,N,N,Chuseok gift
G-04,2026-11-03,Secretary general of the association,Job-related · general,Agricultural product,220000,In person,Courtesy,N,N,Not within a holiday window
G-05,2026-10-21,Park of Hanul Trading,Job-related · general,Goods voucher,50000,In person,Smooth duties,N,N,Commemorative gift after a meeting
G-06,2026-10-22,Park of Hanul Trading,Job-related · general,Meal,65000,In person,Smooth duties,N,N,Dinner on the same day
G-07,2026-12-01,Director of the supporters' club,Personal acquaintance · not job-related,Gift,180000,In person,Courtesy,N,N,Long-time acquaintance
G-08,2026-12-02,CEO of Hanul Trading,Job-related · direct interest,Gift coupon,30000,Left behind,Courtesy,N,N,Left on the desk
G-09,2026-12-03,CEO of Hanul Trading,Job-related · direct interest,Cash,1200000,In person,Another purpose,N,N,Envelope
G-10,2026-06-11,President of Hanul University,Job-related public official or staff,Gift,40000,In person,Smooth duties,N,N,Joint event souvenir
G-11,2026-06-12,President of Hanul University,Job-related public official or staff,Meal,30000,In person,Courtesy,N,N,Lunch
G-12,2026-06-12,President of Hanul University,Job-related public official or staff,Wreath,150000,In person,Courtesy,N,N,Opening ceremony wreath
G-13,2026-12-04,CEO of Hanul Trading,Job-related · direct interest,Cash,2000000,In person,Another purpose,N,N,Second envelope`;

export const SAMPLE_CLEAN_EN = `No,Received date,Giver,Relationship,Item,Value,Method,Purpose,Reported,Returned,Note
C-01,2026-09-05,Chair of the local agricultural co-op,Job-related · general,Agricultural product,150000,Delivery,Courtesy,N,N,Within the Chuseok gift ceiling
C-02,2026-10-14,Korean Records Society,Job-related · general,Meal,45000,In person,Courtesy,N,N,Society lunch
C-03,2026-11-02,A fellow official,Personal acquaintance · not job-related,Gift,30000,In person,Courtesy,N,N,Birthday gift
C-04,2026-11-20,Mother,Family,Cash,300000,In person,Condolence,N,N,Provided by family
C-05,2026-12-05,Hanul University industry office,Job-related public official or staff,Gift,40000,In person,Smooth duties,N,N,Joint event souvenir
C-06,2026-12-06,Hanul University industry office,Job-related public official or staff,Meal,20000,In person,Courtesy,N,N,Working lunch
C-07,2026-11-30,Delta Association,Job-related · general,Wedding money,50000,In person,Courtesy,N,N,Staff wedding
C-08,2026-12-10,A personal acquaintance,Personal acquaintance · not job-related,Gift,60000,In person,Courtesy,N,N,Year-end greeting`;
