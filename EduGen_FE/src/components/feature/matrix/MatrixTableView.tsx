import { useMemo } from "react";
import type { MatrixResponse, MatrixDetailResponse } from "../../../types";
import type { SkillResponse } from "../../../hooks/useSkills";
import type { LevelResponse } from "../../../types";
import type { QuestionTypeDetail } from "../../../types";

interface MatrixTableViewProps {
  matrix: MatrixResponse;
  matrixDetails: MatrixDetailResponse[];
  skills: SkillResponse[];
  levels: LevelResponse[];
  questionTypes: QuestionTypeDetail[];
  topics: any[];
}

interface MatrixRow {
  skillId: number | null;
  skillName: string;
  topicId: number | null;
  topicName: string;
  cells: {
    [levelId: number]: {
      [questionTypeId: number]: number;
    };
  };
  totalPoints: number;
}

interface LevelSummary {
  levelId: number;
  levelName: string;
  questionTypeQuantities: { [questionTypeId: number]: number };
  totalQuantity: number;
  percentages: { [questionTypeId: number]: number };
  totalPercentage: number;
}

export const MatrixTableView: React.FC<MatrixTableViewProps> = ({
  matrix,
  matrixDetails,
  skills,
  levels,
  questionTypes,
  topics,
}) => {
  // topics is passed but not used in this component
  void topics;

  const resolveQuestionTypeId = (detail: MatrixDetailResponse): number => {
    if (typeof detail.questionTypeId === "number") {
      return detail.questionTypeId;
    }
    const key = (detail.questionType ?? detail.questionTypeName ?? "").toUpperCase();
    return questionTypes.find((qt) => qt.name.toUpperCase() === key)?.id ?? 0;
  };

  // Nhóm dữ liệu theo skill và topic
  const matrixRows = useMemo(() => {
    const rowsMap = new Map<string, MatrixRow>();

    matrixDetails.forEach((detail) => {
      const skillId = detail.skillId || 0;
      const skillName = detail.skillName || "Không xác định";

      // Xử lý topics - có thể là array hoặc undefined
      const detailTopics = detail.topics || [];

      if (detailTopics.length === 0) {
        // Nếu không có topics, tạo row với "Không xác định"
        const topicId = 0;
        const topicName = "Không xác định";
        const key = `${skillId}-${topicId}`;

        if (!rowsMap.has(key)) {
          rowsMap.set(key, {
            skillId,
            skillName,
            topicId,
            topicName,
            cells: {},
            totalPoints: 0,
          });
        }

        const row = rowsMap.get(key)!;
        if (!row.cells[detail.levelId]) {
          row.cells[detail.levelId] = {};
        }
        const questionTypeId = detail.questionTypeId || 0;
        row.cells[detail.levelId][questionTypeId] = (row.cells[detail.levelId][questionTypeId] || 0) + detail.quantity;
        row.totalPoints += detail.quantity;
      } else {
        // Có topics - gộp các topics cùng số câu hỏi vào 1 row
        const topicIds = detailTopics
          .map((t) => t.topicId)
          .sort()
          .join("-");
        const key = `${skillId}-${topicIds}`;

        if (!rowsMap.has(key)) {
          // Hiển thị topics xuống dòng
          const topicName = detailTopics.map((t) => t.topicName).join("\n");

          rowsMap.set(key, {
            skillId,
            skillName,
            topicId: detailTopics[0].topicId, // Lấy topicId đầu tiên cho sorting
            topicName: topicName,
            cells: {},
            totalPoints: 0,
          });
        }

        const row = rowsMap.get(key)!;
        if (!row.cells[detail.levelId]) {
          row.cells[detail.levelId] = {};
        }
        const questionTypeId = detail.questionTypeId || 0;
        row.cells[detail.levelId][questionTypeId] = (row.cells[detail.levelId][questionTypeId] || 0) + detail.quantity;
        row.totalPoints += detail.quantity;
      }
    });

    return Array.from(rowsMap.values());
  }, [matrixDetails]);

  // Tính tổng số câu hỏi theo skill
  const skillTotals = useMemo(() => {
    const totals: { [skillId: number]: number } = {};
    matrixRows.forEach((row) => {
      const skillId = row.skillId || 0;
      totals[skillId] = (totals[skillId] || 0) + row.totalPoints;
    });
    return totals;
  }, [matrixRows]);

  // Tính tổng số câu hỏi trong ma trận
  const totalQuestionsInMatrix = useMemo(() => {
    return matrixDetails.reduce((sum, d) => sum + d.quantity, 0);
  }, [matrixDetails]);

  // Tính tổng % điểm cho từng skill
  // Nếu có percentage từ BE, sử dụng nó; nếu không, tính toán từ số lượng câu hỏi
  const skillPercentages = useMemo(() => {
    const percentages: { [skillId: number]: number } = {};

    // Nếu có percentage từ BE, map skill với phần trăm
    if (matrix.percentage) {
      // Map skills với percentage dựa trên skill name
      Object.keys(skillTotals).forEach((skillIdStr) => {
        const skillId = Number(skillIdStr);
        const skill = skills.find((s) => s.id === skillId);
        const skillName = skill?.name?.toLowerCase() || "";

        // Kiểm tra nếu skill name chứa "đọc" hoặc "viết"
        if (skillName.includes("đọc") || skillName.includes("doc")) {
          percentages[skillId] = matrix.percentage?.percentageReading || 0;
        } else if (skillName.includes("viết") || skillName.includes("viet") || skillName.includes("writing")) {
          percentages[skillId] = matrix.percentage?.percentageWriting || 0;
        } else {
          // Nếu không match, tính toán từ số lượng
          percentages[skillId] = matrix.totalQuestions > 0 ? (skillTotals[skillId] / matrix.totalQuestions) * 100 : 0;
        }
      });
    } else {
      // Nếu không có percentage từ BE, tính toán từ số lượng câu hỏi
      Object.keys(skillTotals).forEach((skillIdStr) => {
        const skillId = Number(skillIdStr);
        percentages[skillId] = matrix.totalQuestions > 0 ? (skillTotals[skillId] / matrix.totalQuestions) * 100 : 0;
      });
    }

    return percentages;
  }, [skillTotals, matrix.totalQuestions, matrix.percentage, skills]);

  // Tính tổng hợp theo mức độ và loại câu hỏi
  const levelSummaries = useMemo(() => {
    const levelMap = new Map<number, LevelSummary>();

    levels.forEach((level) => {
      levelMap.set(level.id, {
        levelId: level.id,
        levelName: level.name,
        questionTypeQuantities: {},
        totalQuantity: 0,
        percentages: {},
        totalPercentage: 0,
      });
    });

    // Tính số lượng câu hỏi cho từng mức độ và loại câu hỏi
    matrixDetails.forEach((detail) => {
      const questionTypeId = resolveQuestionTypeId(detail);
      const summary = levelMap.get(detail.levelId);
      if (summary) {
        summary.questionTypeQuantities[questionTypeId] =
          (summary.questionTypeQuantities[questionTypeId] || 0) + detail.quantity;
        summary.totalQuantity += detail.quantity;
      }
    });

    // Tính phần trăm
    // Nếu có percentage từ BE, sử dụng nó; nếu không, tính toán từ số lượng câu hỏi đã phân bổ
    const totalAllocated = Array.from(levelMap.values()).reduce((sum, s) => sum + s.totalQuantity, 0);

    levelMap.forEach((summary) => {
      // Tính phần trăm cho từng question type dựa trên số lượng câu hỏi đã phân bổ
      // (để tổng = 100% trong "Tỉ lệ %" row)
      Object.keys(summary.questionTypeQuantities).forEach((qtIdStr) => {
        const qtId = Number(qtIdStr);
        if (totalAllocated > 0) {
          summary.percentages[qtId] = (summary.questionTypeQuantities[qtId] / totalAllocated) * 100;
        } else {
          summary.percentages[qtId] = 0;
        }
      });

      // Tính tổng phần trăm cho level
      // Nếu có percentage từ BE, sử dụng nó cho "Tổng" row; nếu không, tính từ số lượng
      let levelPercentage: number | null = null;
      if (matrix.percentage) {
        const levelName = summary.levelName.toLowerCase();
        if (levelName.includes("nhận biết") || levelName.includes("nhan biet") || levelName.includes("recognition")) {
          levelPercentage = matrix.percentage.percentageRecognition || null;
        } else if (
          levelName.includes("thông hiểu") ||
          levelName.includes("thong hieu") ||
          levelName.includes("understanding")
        ) {
          levelPercentage = matrix.percentage.percentageUnderstanding || null;
        } else if (
          (levelName.includes("vận dụng") || levelName.includes("van dung") || levelName.includes("application")) &&
          !levelName.includes("cao") &&
          !levelName.includes("high")
        ) {
          levelPercentage = matrix.percentage.percentageApplication || null;
        } else if (
          levelName.includes("vận dụng cao") ||
          levelName.includes("van dung cao") ||
          levelName.includes("high application")
        ) {
          levelPercentage = matrix.percentage.percentageHighApplication || null;
        }
      }

      if (levelPercentage !== null) {
        // Sử dụng phần trăm từ BE cho "Tổng" row
        summary.totalPercentage = levelPercentage;
      } else if (totalAllocated > 0) {
        // Tính toán từ số lượng câu hỏi đã phân bổ
        summary.totalPercentage = (summary.totalQuantity / totalAllocated) * 100;
      } else {
        summary.totalPercentage = 0;
      }
    });

    return Array.from(levelMap.values()).sort((a, b) => a.levelId - b.levelId);
  }, [matrixDetails, levels, matrix.totalQuestions, matrix.percentage, questionTypes]);

  // Nhóm rows theo skill để hiển thị
  const rowsBySkill = useMemo(() => {
    const grouped: { [skillId: number]: MatrixRow[] } = {};
    matrixRows.forEach((row) => {
      const skillId = row.skillId || 0;
      if (!grouped[skillId]) {
        grouped[skillId] = [];
      }
      grouped[skillId].push(row);
    });
    return grouped;
  }, [matrixRows]);

  // Lấy tên kỹ năng
  const getSkillName = (skillId: number | null) => {
    if (!skillId) return "Không xác định";
    const skill = skills.find((s) => s.id === skillId);
    return skill ? skill.name : `ID: ${skillId}`;
  };

  // Sắp xếp levels theo thứ tự: Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao
  const sortedLevels = useMemo(() => {
    return [...levels].sort((a, b) => {
      const order: { [key: string]: number } = {
        "nhận biết": 1,
        "thông hiểu": 2,
        "vận dụng": 3,
        "vận dụng cao": 4,
      };
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aOrder = order[aName] || 99;
      const bOrder = order[bName] || 99;
      return aOrder - bOrder;
    });
  }, [levels]);

  // Sắp xếp question types: Trắc nghiệm trước, Tự luận sau
  const sortedQuestionTypes = useMemo(() => {
    return [...questionTypes].sort((a, b) => {
      const aName = a.displayName || a.name;
      const bName = b.displayName || b.name;
      // Trắc nghiệm trước
      if (aName.toLowerCase().includes("trắc nghiệm")) return -1;
      if (bName.toLowerCase().includes("trắc nghiệm")) return 1;
      // Tự luận sau
      if (aName.toLowerCase().includes("tự luận")) return 1;
      if (bName.toLowerCase().includes("tự luận")) return -1;
      return 0;
    });
  }, [questionTypes]);

  // Lấy giá trị cell
  const getCellValue = (row: MatrixRow, levelId: number, questionTypeId: number): number => {
    return row.cells[levelId]?.[questionTypeId] || 0;
  };

  // Sắp xếp skills để hiển thị theo thứ tự
  const sortedSkillIds = useMemo(() => {
    return Object.keys(rowsBySkill)
      .map(Number)
      .sort((a, b) => a - b);
  }, [rowsBySkill]);

  // Tính tổng theo nhóm level (Basic vs Advanced) cho dòng "Tổng"
  const levelGroupTotals = useMemo(() => {
    // Basic = Nhận biết + Thông hiểu
    // Advanced = Vận dụng + Vận dụng cao
    
    // Lấy percentageBasic và percentageAdvanced từ matrix nếu có
    const percentageBasic = matrix.percentage?.percentageBasic || null;
    const percentageAdvanced = matrix.percentage?.percentageAdvanced || null;

    // Nếu có từ BE thì dùng, không thì tính toán
    if (percentageBasic !== null && percentageAdvanced !== null) {
      return {
        basic: percentageBasic,
        advanced: percentageAdvanced,
      };
    }

    // Tính toán từ matrixDetails
    let basicQuantity = 0;
    let advancedQuantity = 0;

    matrixDetails.forEach((detail) => {
      const level = levels.find(l => l.id === detail.levelId);
      const levelName = level?.name?.toLowerCase() || '';

      if (levelName.includes('nhận biết') || levelName.includes('nhan biet') || 
          levelName.includes('thông hiểu') || levelName.includes('thong hieu')) {
        basicQuantity += detail.quantity;
      } else if (levelName.includes('vận dụng') || levelName.includes('van dung')) {
        advancedQuantity += detail.quantity;
      }
    });

    const total = basicQuantity + advancedQuantity;
    
    return {
      basic: total > 0 ? (basicQuantity / total) * 100 : 0,
      advanced: total > 0 ? (advancedQuantity / total) * 100 : 0,
    };
  }, [matrixDetails, levels, matrix.percentage]);

  return (
    <div className="overflow-x-auto">
      <table
        className="w-full border border-gray-800 text-sm"
        style={{ borderCollapse: "collapse", tableLayout: "auto" }}
      >
        {/* Header */}
        <thead>
          {/* Row 1: Main headers */}
          <tr className="bg-gray-100">
            <th rowSpan={3} className="border border-gray-800 px-2 py-2 text-center font-bold align-middle">
              TT
            </th>
            <th rowSpan={3} className="border border-gray-800 px-2 py-2 text-center font-bold align-middle">
              Kĩ năng
            </th>
            <th rowSpan={3} className="border border-gray-800 px-2 py-2 text-center font-bold align-middle">
              Nội dung/đơn vị kĩ năng
            </th>
            <th
              colSpan={sortedLevels.length * sortedQuestionTypes.length}
              className="border border-gray-800 px-2 py-2 text-center font-bold align-middle"
            >
              Mức độ nhận thức
            </th>
            <th rowSpan={3} className="border border-gray-800 px-2 py-2 text-center font-bold align-middle">
              Tổng % điểm
            </th>
          </tr>
          {/* Row 2: Level headers */}
          <tr className="bg-gray-50">
            {sortedLevels.map((level) => (
              <th
                key={level.id}
                colSpan={sortedQuestionTypes.length}
                className="border border-gray-800 px-2 py-2 text-center font-semibold align-middle"
              >
                {level.name}
              </th>
            ))}
          </tr>
          {/* Row 3: Question type headers */}
          <tr className="bg-gray-50">
            {sortedLevels.map((level) =>
              sortedQuestionTypes.map((qt) => (
                <th
                  key={`${level.id}-${qt.id}`}
                  className="border border-gray-800 px-2 py-1 text-center text-xs font-medium align-middle"
                  style={{ minWidth: "60px", width: "60px" }}
                >
                  {qt.displayName || qt.name}
                </th>
              ))
            )}
          </tr>
        </thead>
        <tbody className="bg-white">
          {/* Data rows grouped by skill */}
          {sortedSkillIds.map((skillId, skillIndex) => {
            const skillRows = rowsBySkill[skillId];
            const skillName = getSkillName(skillId);
            const skillPercentage = skillPercentages[skillId] || 0;

            return skillRows.map((row, rowIndex) => {
              const isFirstInSkill = rowIndex === 0;

              return (
                <tr key={`${row.skillId}-${row.topicId}-${rowIndex}`} className="hover:bg-gray-50">
                  {isFirstInSkill && (
                    <>
                      <td
                        rowSpan={skillRows.length}
                        className="border border-gray-800 px-2 py-2 text-center font-semibold bg-gray-100 align-middle"
                      >
                        {skillIndex + 1}
                      </td>
                      <td
                        rowSpan={skillRows.length}
                        className="border border-gray-800 px-2 py-2 text-left font-semibold bg-gray-100 align-middle"
                      >
                        {skillName}
                      </td>
                    </>
                  )}
                  <td className="border border-gray-800 px-0 py-0 text-left align-middle bg-white">
                    {row.topicName.split("\n").map((topic, idx, arr) => (
                      <div key={idx} className={`px-2 py-2 ${idx < arr.length - 1 ? "border-b border-gray-800" : ""}`}>
                        {topic}
                      </div>
                    ))}
                  </td>
                  {sortedLevels.map((level) =>
                    sortedQuestionTypes.map((qt) => {
                      const value = getCellValue(row, level.id, qt.id);

                      // Kiểm tra nếu cần hiển thị dấu *
                      // Dấu * được hiển thị khi: skill là "Viết", quantity = 1, và question type là "Tự luận"
                      const skillName = row.skillName?.toLowerCase() || "";
                      const isWritingSkill =
                        skillName.includes("viết") || skillName.includes("writing") || row.skillId === 2;
                      const qtName = (qt.displayName || qt.name).toLowerCase();
                      const isEssayType =
                        qtName.includes("tự luận") || qtName.includes("tu luan") || qtName.includes("essay");
                      const showAsterisk = isWritingSkill && isEssayType && value === 1;

                      return (
                        <td
                          key={`${level.id}-${qt.id}`}
                          className="border border-gray-800 px-2 py-2 text-center align-middle bg-white"
                          style={{ minWidth: "60px", width: "60px" }}
                        >
                          {value > 0 ? (
                            <>
                              {value}
                              {showAsterisk && <span className="text-gray-600">*</span>}
                            </>
                          ) : (
                            ""
                          )}
                        </td>
                      );
                    })
                  )}
                  {isFirstInSkill && (
                    <td
                      rowSpan={skillRows.length}
                      className="border border-gray-800 px-2 py-2 text-center font-bold bg-gray-100 align-middle"
                      style={{ minWidth: "60px", width: "60px" }}
                    >
                      {skillPercentage > 0 ? Math.round(skillPercentage) : ""}
                    </td>
                  )}
                </tr>
              );
            });
          })}

          {/* Summary row: Tỉ lệ % - Phần trăm theo level */}
          <tr className="bg-yellow-50 font-semibold">
            <td colSpan={3} className="border border-gray-800 px-2 py-2 text-left font-bold align-middle text-sm">
              Tỉ lệ %
            </td>
            {sortedLevels.map((level) => {
              const summary = levelSummaries.find((s) => s.levelId === level.id);
              const totalPercentage = summary?.totalPercentage || 0;
              return (
                <td
                  key={level.id}
                  colSpan={sortedQuestionTypes.length}
                  className="border border-gray-800 px-2 py-2 text-center align-middle"
                >
                  {totalPercentage > 0 && (
                    <div className="text-red-600 font-bold text-sm">
                      {Math.round(totalPercentage)}%
                    </div>
                  )}
                </td>
              );
            })}
            <td rowSpan={2} className="border border-gray-800 px-2 py-2 text-center font-bold align-middle" style={{ minWidth: "60px", width: "60px" }}>
              <div className="text-gray-900 font-bold text-sm">100</div>
            </td>
          </tr>

          {/* Summary row: Tổng */}
          <tr className="bg-red-50 font-bold">
            <td colSpan={3} className="border border-gray-800 px-2 py-2 text-left align-middle font-bold text-sm">
              Tổng
            </td>
            {/* Basic: Nhận biết + Thông hiểu */}
            <td
              colSpan={2 * sortedQuestionTypes.length}
              className="border border-gray-800 px-2 py-2 text-center align-middle"
            >
              {levelGroupTotals.basic > 0 && (
                <div className="text-red-600 font-bold text-sm">
                  {Math.round(levelGroupTotals.basic)}%
                </div>
              )}
            </td>
            {/* Advanced: Vận dụng + Vận dụng cao */}
            <td
              colSpan={2 * sortedQuestionTypes.length}
              className="border border-gray-800 px-2 py-2 text-center align-middle"
            >
              {levelGroupTotals.advanced > 0 && (
                <div className="text-red-600 font-bold text-sm">
                  {Math.round(levelGroupTotals.advanced)}%
                </div>
              )}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};
