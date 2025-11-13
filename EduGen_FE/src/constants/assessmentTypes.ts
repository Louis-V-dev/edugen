export interface AssessmentTypeOption {
  value: string;
  label: string;
}

export const ASSESSMENT_TYPES: AssessmentTypeOption[] = [
  { value: 'ORAL', label: 'Kiểm tra miệng' },
  { value: 'FIFTEEN_MINUTE', label: 'Kiểm tra 15 phút' },
  { value: 'PERIOD', label: 'Kiểm tra 1 tiết' },
  { value: 'MIDTERM', label: 'Kiểm tra giữa kỳ' },
  { value: 'FINAL', label: 'Kiểm tra cuối kỳ' },
  { value: 'FORMATIVE', label: 'Đánh giá thường xuyên' },
  { value: 'SUMMATIVE', label: 'Đánh giá định kỳ' },
];

export const ASSESSMENT_TYPE_MAP = new Map(
  ASSESSMENT_TYPES.map(({ value, label }) => [value.toUpperCase(), label]),
);

export const getAssessmentTypeLabel = (value?: string | null): string => {
  if (!value) return 'Chưa chỉ định';
  const label = ASSESSMENT_TYPE_MAP.get(value.toUpperCase());
  return label ?? value;
};

