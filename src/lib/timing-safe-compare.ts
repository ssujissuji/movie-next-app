import { timingSafeEqual } from 'crypto';

/**
 * WHY: JavaScript의 === 연산자는 첫 번째 불일치 문자에서 즉시 반환하므로
 * 응답 시간 차이로 비밀번호를 한 글자씩 추론할 수 있다.
 * timingSafeEqual은 입력 길이와 무관하게 항상 동일한 시간이 소요된다.
 */
export function timingSafeCompare(input: string, expected: string): boolean {
  const maxLen = Math.max(input.length, expected.length, 1);
  const bufInput = Buffer.alloc(maxLen, 0);
  const bufExpected = Buffer.alloc(maxLen, 0);
  bufInput.write(input);
  bufExpected.write(expected);
  return input.length === expected.length && timingSafeEqual(bufInput, bufExpected);
}
