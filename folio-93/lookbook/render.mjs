// node folio-93/lookbook/render.mjs. The published page includes the first cover and all photo links.
import {writeFile} from 'node:fs/promises';
import {modelHeader,renderModelImages} from './model-images.js';
import {cross,external} from './model-looks.js';

const services=[['blog','브랜드 블로그 대행'],['hpblog','홈페이지형 블로그'],['website','홈페이지 제작'],['model-images','모델 이미지 제작'],['instagram','인스타그램 마케팅'],['cafe','카페 바이럴 마케팅'],['place','플레이스 관리'],['daangn','당근 마케팅']];
const page=`<!doctype html>
<html lang="ko" class="no-js">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#0b1425">
<meta name="description" content="안경테·선글라스 모델 착용 이미지를 만듭니다. 실제 제품과 안경테 모양이 같은지 안경사가 직접 검수합니다.">
<title>안경테·선글라스 모델 이미지 제작 · 고또마케팅</title>
<link rel="icon" href="data:,">
<link rel="preload" as="font" type="font/woff2" href="lookbook/Anton.woff2" crossorigin>
<link rel="preload" as="font" type="font/woff2" href="lookbook/KottoText.woff2" crossorigin>
<link rel="stylesheet" href="lookbook/base.css">
<link rel="stylesheet" href="lookbook/model-images.css?v=3">
<link rel="stylesheet" href="lookbook/model-gallery.css">
<link rel="stylesheet" href="lookbook/editorial.css?v=3">
<script src="lookbook/transfer.js"></script>
<script defer src="optics/gsap.min.js"></script>
<script defer src="optics/ScrollTrigger.min.js"></script>
<script defer src="lookbook/DrawSVGPlugin.min.js"></script>
<script type="module" src="lookbook/main.js?v=3.1"></script>
</head>
<body data-page="model-images" data-key="model-images">
<a class="skip-link" href="#main">본문 바로가기</a>
${modelHeader()}
<dialog id="site-menu" aria-label="전체 메뉴">
  <div class="menu-top"><a href="index.html" lang="en" aria-label="고또마케팅 홈">KOTTO</a><button data-menu-close>닫기 ${cross}</button></div>
  <div class="menu-columns">
    <nav aria-label="전체 메뉴"><a href="index.html">처음으로</a><a href="about.html">고또마케팅</a><a href="services.html">하는 일</a><a href="contact.html?service=model-images" data-contact>상담 문의</a><a href="location.html">오시는 길</a></nav>
    <nav aria-label="서비스 상세">${services.map(([key,label])=>`<a href="service-${key}.html"${key==='model-images'?' aria-current="page"':''}>${label}${external}</a>`).join('')}</nav>
  </div>
  <button id="v-motion" aria-pressed="false">동작 줄이기</button>
</dialog>
<main id="main" tabindex="-1">${renderModelImages()}</main>
</body></html>
`;
await writeFile(new URL('../service-model-images.html',import.meta.url),page);
