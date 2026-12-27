import test from "node:test";
import assert from "node:assert/strict";
import { assignDistrict, normalizeDistrictOverride } from "./districts.js";

test("구역반 판별은 리엔파크 4단지 동 번호로 반을 나눈다", () => {
  const result = assignDistrict("서울특별시 강남구 헌릉로590길 88", "406동 1201호");
  assert.equal(result.no, "2");
  assert.equal(result.ban, "2-2");
});

test("구역반 판별은 래미안포레 동 번호로 반을 나눈다", () => {
  const result = assignDistrict("서울특별시 강남구 밤고개로21길 25", "309동 802호");
  assert.equal(result.no, "11");
  assert.equal(result.ban, "11-3");
});

test("구역반 판별은 한양수자인을 12구역으로 처리한다", () => {
  const result = assignDistrict("서울특별시 강남구 자곡로 260", "420동 301호");
  assert.equal(result.no, "12");
  assert.equal(result.ban, "12-4");
});

test("구역반 판별은 아이파크를 8구역 2반으로 처리한다", () => {
  const result = assignDistrict("서울특별시 강남구 자곡로 175", "707동");
  assert.equal(result.no, "8");
  assert.equal(result.ban, "8-2");
});

test("구역반 판별은 자곡로7길의 모든 번지를 8구역 1반으로 처리한다", () => {
  const addresses = [
    "서울특별시 강남구 자곡로 7길 4",
    "서울특별시 강남구 자곡로7길 8-1",
    "서울특별시 강남구 자곡로 7길 20-11",
    "서울특별시 강남구 자곡로 7길 26",
    "서울특별시 강남구 자곡로7길 30",
    "서울특별시 강남구 자곡로 7길 32-2",
    "서울특별시 강남구 자곡로7길 36-9"
  ];
  for (const address of addresses) {
    const result = assignDistrict(address, "101동 502호");
    assert.equal(result.no, "8", address);
    assert.equal(result.ban, "8-1", address);
  }
});

test("구역반 판별은 자곡로7길 주소에 건물명이 붙어도 8구역 1반을 유지한다", () => {
  const result = assignDistrict("서울특별시 강남구 자곡로 7길 26 (자곡동)", "");
  assert.equal(result.no, "8");
  assert.equal(result.ban, "8-1");
});

test("구역반 판별은 방죽1마을 주소 번호로 9구역 반을 나눈다", () => {
  const lower = assignDistrict("서울특별시 강남구 밤고개로24길 42", "");
  assert.equal(lower.no, "9");
  assert.equal(lower.ban, "9-2");

  const upper = assignDistrict("서울특별시 강남구 밤고개로24길 80", "");
  assert.equal(upper.no, "9");
  assert.equal(upper.ban, "9-3");
});

test("구역반 판별은 방죽마을과 10구역 도로를 9구역과 혼동하지 않는다", () => {
  const village = assignDistrict("서울특별시 강남구 율현동 방죽마을", "");
  assert.equal(village.no, "10");
  assert.equal(village.ban, "10-1");

  const road23 = assignDistrict("서울특별시 강남구 밤고개로23길 12", "");
  assert.equal(road23.no, "10");
  assert.equal(road23.ban, "10-1");

  const road27 = assignDistrict("서울특별시 강남구 밤고개로 27길 7", "");
  assert.equal(road27.no, "10");
  assert.equal(road27.ban, "10-2");

  const road29 = assignDistrict("서울특별시 강남구 밤고개로29길 8", "");
  assert.equal(road29.no, "10");
  assert.equal(road29.ban, "10-2");
});

test("구역반 판별 실패 시 99구역 구역외로 처리한다", () => {
  const result = assignDistrict("서울특별시 강남구 테헤란로 123", "1001호");
  assert.equal(result.no, "99");
  assert.equal(result.name, "구역외");
  assert.equal(result.ban, "99-1");
});

test("구역반 수동 선택은 허용된 반으로 저장한다", () => {
  const auto = assignDistrict("서울특별시 강남구 자곡로 260", "420동 301호");
  const result = normalizeDistrictOverride({ no: "12", ban: "12-2" }, auto);
  assert.equal(result.no, "12");
  assert.equal(result.ban, "12-2");
  assert.equal(result.confidence, "manual");
});

test("구역반 수동 선택 반이 잘못되면 해당 구역 기본 반으로 보정한다", () => {
  const auto = assignDistrict("서울특별시 강남구 자곡로 260", "420동 301호");
  const result = normalizeDistrictOverride({ no: "12", ban: "12-99" }, auto);
  assert.equal(result.no, "12");
  assert.equal(result.ban, "12-1");
});
