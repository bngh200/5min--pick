# 5min-pick — 오늘은 뭘 하지? · 추천템 모음

쿠팡 파트너스 추천 상품을 번호·카테고리·검색으로 둘러볼 수 있는 모바일 우선 정적 웹페이지입니다.
공개 주소: https://bngh200.github.io/5min-pick/

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 화면 뼈대 (고지 배너·헤더·검색창·상품 목록·채널 링크) |
| `styles.css` | 디자인 (크림/화이트 + 오렌지·다크네이비, 큰 글씨) |
| `app.js` | `products.json`을 읽어 카드 렌더링, 검색·카테고리 필터 |
| `products.json` | **상품 데이터 (새 상품은 여기에 추가)** |
| `images/` | 상품 썸네일 (640×640 JPG, `01.jpg`…`14.jpg`) |

## 새 상품 추가 방법

1. **썸네일 준비** — 새 상품 이미지를 가로·세로 최대 640px JPG로 저장해 `images/` 폴더에 다음 번호로 넣습니다. (예: 15번 상품 → `images/15.jpg`)
   ```bash
   python3 -c "from PIL import Image; im=Image.open('원본.jpg').convert('RGB'); im.thumbnail((640,640)); im.save('images/15.jpg','JPEG',quality=82,optimize=True)"
   ```
2. **`products.json`에 항목 추가** — `products` 배열에 아래 형식으로 한 줄(객체)을 더합니다. `no`는 기존 번호 + 1, `group`은 필터 버튼에 쓰이는 분류(`식재료`, `주방`, `욕실·안전`, `생활·이동`, `가족·안전`, `건강·가전`)입니다. 새 `group` 값을 쓰면 필터 버튼도 자동으로 생깁니다.
   ```json
   {
     "no": "15",
     "date": "2026-12-30",
     "category": "주방·조리",
     "group": "주방",
     "title": "상품명 그대로",
     "price": "12,900원",
     "point": "핵심 포인트 한 줄",
     "url": "https://link.coupang.com/a/발급받은링크",
     "image": "images/15.jpg"
   }
   ```
3. **확인 후 배포** — 미리보기(`python3 -m http.server 8000`)로 확인한 뒤 커밋·푸시하면 1~2분 안에 사이트에 반영됩니다.
   ```bash
   git add . && git commit -m "15번 상품 추가" && git push
   ```

> 정렬은 상품 번호가 큰 순서(최신순)로 자동 표시되므로, 번호만 늘리면 맨 위에 나타납니다.
> 링크는 반드시 쿠팡 파트너스에서 발급받은 `link.coupang.com/a/...` 주소를 넣어 주세요.
