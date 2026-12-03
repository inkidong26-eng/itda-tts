// 앱 이름 글자. 곁잇다는 갈색에서 파랑으로 끊김 없이 이어지는 한 덩어리(.brand-flow), 잇다는 예전 그대로 청록.
import { BRAND } from "../brand";

export function BrandName({ className = "" }: { className?: string }) {
  return <span className={`${className} ${BRAND.flowName ? "brand-flow" : "text-brand-dark"}`}>{BRAND.ko}</span>;
}
