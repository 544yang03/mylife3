# MyLife — 개인 생활 관리 웹사이트

네가 보내준 MyLife 기획 이미지의 보라색 대시보드 스타일을 기준으로 만든 정적 웹앱입니다. 별도 서버나 터미널 없이 GitHub Pages에 올려 계속 운영할 수 있습니다.

## 파일 구성
- `index.html` — 웹사이트 화면 구조
- `style.css` — 반응형 디자인과 라이트/다크 테마
- `app.js` — 일정·시간 분석·통계·가계부·운동·설정 기능
- `cloud.js` — 선택형 Firebase 로그인 및 기기 간 동기화
- `.nojekyll` — GitHub Pages 정적 파일 처리

## 주요 기능

### 일정 관리
- 월간 달력과 하루 00:00~24:00 시간표
- 고정·변동·중요·취침 일정의 추가, 수정, 삭제
- 일정 유형 및 카테고리 지정, 메모, 하루 종일 일정
- 날짜를 넘기는 일정 지원
- 매일·매주(요일 선택)·매월 반복 일정과 반복 종료일
- 일정 시간 충돌 확인 및 우선순위 경고(중요 > 고정 > 변동)
- 일정 사이 여유 시간 경고

### 시간 분석 및 월간 통계
- 일정 유형별 시간 분포 차트
- 일별 사용 시간 추이, 카테고리별 사용 시간
- 월간 전체 시간, 기록 시간, 활용률, 미확정시간
- 최근 월별 사용 시간 비교

### 가계부
- 고정·변동 수입 및 지출 등록, 완료 상태, 삭제
- 다음 달에도 금액을 유지하는 고정 수입·지출
- 공과금·월세와 분담 인원, 납부 여부
- 실제 잔액과 남은 고정 수입·지출을 반영한 월말 예상 잔액

### 운동 및 설정
- 요일별 운동 루틴과 실제 운동 기록
- 라이트/다크 테마
- 일정 충돌 및 여유 시간 경고 설정
- JSON 데이터 백업 및 복원, 데이터 초기화

## GitHub Pages 업로드 방법 (브라우저만 사용)

1. GitHub 계정으로 https://github.com 에 로그인합니다.
2. 오른쪽 위 `+` → `New repository`를 누릅니다.
3. 저장소 이름을 `mylife`로 입력하고 `Public`을 선택한 뒤 `Create repository`를 누릅니다.
4. 새 저장소 화면에서 `uploading an existing file` 링크를 누릅니다. 링크가 보이지 않으면 `Add file` → `Upload files`를 선택합니다.
5. 이 폴더 안의 `index.html`, `style.css`, `app.js`, `cloud.js`, `.nojekyll`, `README.md` 파일을 모두 선택해 업로드합니다. ZIP 파일 자체가 아니라 압축을 푼 **파일들**을 올려야 합니다.
6. 아래의 `Commit changes`를 눌러 업로드를 확정합니다.
7. 저장소의 `Settings` → 왼쪽 `Pages`로 이동합니다.
8. `Build and deployment`에서 `Deploy from a branch`를 선택합니다.
9. Branch는 `main`, 폴더는 `/(root)`로 설정하고 `Save`를 누릅니다.
10. 잠시 기다린 뒤 Pages 화면에 표시되는 주소를 엽니다. 주소 형식은 보통 `https://깃허브아이디.github.io/mylife/`입니다.

이후 수정본을 올릴 때는 같은 저장소에서 파일을 교체하고 `Commit changes`를 누르면 됩니다. 배포는 GitHub가 자동으로 처리하므로 컴퓨터를 켜 두거나 터미널을 실행할 필요가 없습니다.

## PC·휴대폰 데이터 동기화 설정 (선택 사항)

웹사이트는 Firebase 없이도 동작하고 브라우저에 자동 저장됩니다. PC와 휴대폰에서 같은 데이터를 공유하려면 아래 클라우드 설정을 한 번만 진행합니다. Firebase Spark 무료 요금제의 사용량 한도 내에서 사용할 수 있습니다.

1. https://console.firebase.google.com/ 에서 Google 계정으로 Firebase 프로젝트를 만듭니다.
2. 프로젝트 설정의 `General`에서 웹 앱(</>)을 추가하고 표시되는 웹 앱 설정에서 `apiKey`, `authDomain`, `projectId`, `appId`를 확인합니다.
3. Firebase `Authentication` → `Sign-in method`에서 `Google`을 사용 설정합니다.
4. Authentication의 승인된 도메인 목록에 GitHub Pages 도메인(예: `사용자아이디.github.io`)을 추가합니다.
5. Firebase `Firestore Database`에서 데이터베이스를 생성합니다.
6. Firestore의 `Rules` 탭에 아래 규칙을 넣고 게시합니다. 이 규칙은 로그인한 사용자 본인의 UID 경로만 읽고 쓸 수 있게 제한합니다.

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/mylife/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

7. MyLife 웹사이트의 `설정` → `클라우드 동기화`에 `API Key`, `Auth Domain`, `Project ID`, `App ID`를 입력하고 `설정 저장`을 누릅니다.
8. `Google 로그인 및 동기화`를 누르고 Google 계정으로 로그인합니다. 처음 연결한 기기의 데이터는 클라우드에 저장됩니다.
9. 휴대폰 등 다른 기기에서도 웹사이트를 열고 같은 Firebase 설정 4개를 입력한 뒤 같은 Google 계정으로 로그인합니다. 이후 변경 사항이 클라우드로 저장됩니다.

Firebase 웹 앱 설정값은 브라우저에 노출되는 공개 설정값이므로 비밀 키처럼 취급하지 않아도 되지만, **Firestore 보안 규칙은 반드시 위와 같이 UID 기준으로 제한**해야 합니다. 규칙을 공개 읽기/쓰기로 설정하지 마세요.

## 데이터 저장 및 중요 안내

- Firebase에 로그인하지 않은 동안은 브라우저 `localStorage`에 자동 저장됩니다. 로그인하면 해당 계정의 클라우드 데이터가 불러와지고 이후 변경 사항이 동기화됩니다.
- 클라우드 데이터와 로컬 데이터가 이미 각각 존재할 경우, 로그인 시 클라우드 데이터가 우선 적용됩니다. 처음 연결하기 전 중요한 데이터는 `설정`에서 JSON 백업을 내려받으세요.
- 브라우저 기록/사이트 데이터를 지우기 전에 JSON 백업을 권장합니다. 클라우드 동기화는 인터넷 연결이 필요하며, 오프라인 중 다른 기기에서 동시에 수정한 데이터의 자동 병합까지 보장하지는 않습니다.
- 차트 라이브러리와 Firebase SDK는 CDN에서 불러오므로 온라인 상태에서 사용해야 합니다.
- GitHub Pages는 무료이며 Firebase는 무료 Spark 요금제의 사용량 한도가 적용됩니다. 사용량 한도를 넘기지 않는 범위에서 운영하세요.

## 첫 실행

웹사이트 첫 실행에는 예시 일정·수입·지출·운동 루틴이 표시됩니다. 실제 데이터를 입력하기 전에 예시 데이터가 필요 없다면 `설정` → `초기화`를 선택할 수 있습니다. 초기화는 되돌릴 수 없으므로 필요한 데이터는 먼저 백업하세요.
