import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, Edit, Filter, List, Plus, RefreshCcw, Table, Trash2, X } from "lucide-react";
import { Button } from "../../../components/common/Button";
import { Input } from "../../../components/common/Input";
import { MatrixTableView } from "../../../components/feature/matrix/MatrixTableView";
import { useMatrixDetails } from "../../../hooks/useMatrixDetails";
import { useTopics } from "../../../hooks/useTopics";
import { useSkills } from "../../../hooks/useSkills";
import { useLevels } from "../../../hooks/useLevels";
import { matrixService } from "../../../services/matrixService";
import { QUESTION_TYPE_DETAILS } from "../../../constants/questionTypes";
import { notify } from "../../../components/common/Toast";
import type { MatrixDetailRequest, MatrixDetailResponse, MatrixResponse } from "../../../types";

interface MatrixDetailForm extends MatrixDetailRequest {
  id?: number;
  questionTypeId?: number | null;
  skillId?: number | null;
}

const MatrixDetailsContent: React.FC<{ matrix: MatrixResponse; onBack: () => void }> = ({ matrix, onBack }) => {
  const {
    matrixDetails,
    pageData,
    isLoading,
    error,
    searchMatrixDetails,
    createMatrixDetail,
    updateMatrixDetail,
    deleteMatrixDetail,
    clearError,
  } = useMatrixDetails();
  const { topics, fetchTopics } = useTopics();
  const { skills, fetchSkills } = useSkills();
  const { levels, fetchLevels } = useLevels();

  const [viewMode, setViewMode] = useState<"list" | "matrix">("list");
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [allMatrixDetails, setAllMatrixDetails] = useState<MatrixDetailResponse[]>([]);
  const [isLoadingAllDetails, setIsLoadingAllDetails] = useState(false);

  const [filterQuestionTypeId, setFilterQuestionTypeId] = useState<number | undefined>(undefined);
  const [filterSkillId, setFilterSkillId] = useState<number | undefined>(undefined);
  const [filterLevelId, setFilterLevelId] = useState<number | undefined>(undefined);

  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: matrix.id,
    topicIds: [],
    levelId: 0,
    questionTypeId: null,
    skillId: null,
    quantity: 0,
  });

  const [batchFormData, setBatchFormData] = useState({
    skillId: 0,
    selectedTopicIds: [] as number[],
    quantities: {} as { [key: string]: number },
  });

  useEffect(() => {
    if (typeof matrix.gradeId === "number") {
      void fetchTopics(matrix.gradeId);
    } else {
      void fetchTopics();
    }
    void fetchSkills();
    void fetchLevels();
  }, [matrix.gradeId, fetchTopics, fetchSkills, fetchLevels]);

  useEffect(() => {
    if (viewMode === "list") {
      searchMatrixDetails({
        matrixId: matrix.id,
        page: currentPage,
        size: pageSize,
        sort: "id,asc",
      }).catch((err) => console.error("Failed to load matrix details", err));
    }
  }, [viewMode, matrix.id, currentPage, pageSize, searchMatrixDetails]);

  useEffect(() => {
    if (viewMode === "matrix") {
      setIsLoadingAllDetails(true);
      searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000,
        sort: "id,asc",
      })
        .catch((err) => console.error("Failed to load matrix details for matrix view", err))
        .finally(() => setIsLoadingAllDetails(false));
    }
  }, [viewMode, matrix.id, searchMatrixDetails]);

  useEffect(() => {
    if (viewMode === "matrix") {
      if (matrixDetails.length > 0) {
        setAllMatrixDetails([...matrixDetails]);
        setIsLoadingAllDetails(false);
      } else if (!isLoading) {
        setIsLoadingAllDetails(false);
      }
    }
  }, [viewMode, matrixDetails, isLoading]);

  const totalQuestions = useMemo(
    () => matrixDetails.reduce((sum, detail) => sum + detail.quantity, 0),
    [matrixDetails]
  );

  // Tự động chuyển về view "Danh sách" nếu số câu hỏi không đủ
  useEffect(() => {
    if (viewMode === "matrix" && totalQuestions !== matrix.totalQuestions) {
      setViewMode("list");
    }
  }, [viewMode, totalQuestions, matrix.totalQuestions]);

  const filteredDetails = useMemo(() => {
    return matrixDetails.filter((detail) => {
      if (filterQuestionTypeId && detail.questionTypeId !== filterQuestionTypeId) {
        return false;
      }
      if (filterSkillId && detail.skillId !== filterSkillId) {
        return false;
      }
      if (filterLevelId && detail.levelId !== filterLevelId) {
        return false;
      }
      return true;
    });
  }, [matrixDetails, filterQuestionTypeId, filterSkillId, filterLevelId]);

  const getQuestionTypeDetailById = (id: number | null | undefined) =>
    typeof id === "number" ? QUESTION_TYPE_DETAILS.find((qt) => qt.id === id) : undefined;

  const handleRefresh = () => {
    if (viewMode === "list") {
      searchMatrixDetails({
        matrixId: matrix.id,
        page: currentPage,
        size: pageSize,
        sort: "id,asc",
      }).catch((err) => console.error("Failed to refresh matrix details", err));
    } else {
      setIsLoadingAllDetails(true);
      searchMatrixDetails({
        matrixId: matrix.id,
        page: 0,
        size: 1000,
        sort: "id,asc",
      })
        .catch((err) => console.error("Failed to refresh matrix table view", err))
        .finally(() => setIsLoadingAllDetails(false));
    }
  };

  const handleCreate = () => {
    setFormMode("create");
    setEditingDetail(null);
    setFormData({
      matrixId: matrix.id,
      topicIds: [],
      levelId: 0,
      questionTypeId: null,
      skillId: null,
      quantity: 0,
    });
    setBatchFormData({
      skillId: 0,
      selectedTopicIds: [],
      quantities: {},
    });
    setIsFormOpen(true);
  };

  const handleEdit = (detail: MatrixDetailResponse) => {
    setFormMode("edit");
    setEditingDetail(detail);

    const selectedSkillId = detail.skillId;
    const selectedSkill = skills.find((s: any) => s.id === selectedSkillId);
    const isWritingSkill =
      selectedSkill?.name?.toLowerCase().includes("viết") ||
      selectedSkill?.name?.toLowerCase().includes("writing") ||
      selectedSkillId === 2;

    let questionTypeId = detail.questionTypeId || null;
    if (isWritingSkill && !questionTypeId) {
      const essayType = QUESTION_TYPE_DETAILS.find(
        (qt) =>
          (qt.displayName || qt.name).toLowerCase().includes("tự luận") ||
          (qt.displayName || qt.name).toLowerCase().includes("tu luan") ||
          (qt.displayName || qt.name).toLowerCase().includes("essay")
      );
      if (essayType) {
        questionTypeId = essayType.id;
      }
    }

    setFormData({
      id: detail.id,
      matrixId: detail.matrixId,
      topicIds: detail.topics?.map((t) => t.topicId) ?? [],
      levelId: detail.levelId,
      questionTypeId,
      skillId: detail.skillId ?? null,
      quantity: detail.quantity,
    });
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setFormMode("create");
    setEditingDetail(null);
  };

  const handleDelete = async (detailId: number) => {
    try {
      await deleteMatrixDetail(detailId);
      notify.success("Xóa chi tiết ma trận thành công");
      handleRefresh();
    } catch (deleteError) {
      console.error("Failed to delete matrix detail", deleteError);
      notify.error("Không thể xóa chi tiết ma trận. Vui lòng thử lại.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.skillId || formData.skillId === 0) {
      notify.error("Vui lòng chọn kỹ năng");
      return;
    }

    if (!formData.topicIds || formData.topicIds.length === 0) {
      notify.error("Vui lòng chọn ít nhất một chủ đề");
      return;
    }

    if (!formData.questionTypeId || formData.questionTypeId === 0) {
      notify.error("Vui lòng chọn loại câu hỏi");
      return;
    }

    if (formData.levelId === 0) {
      notify.error("Vui lòng chọn mức độ");
      return;
    }

    if (formData.quantity < 0) {
      notify.error("Số lượng phải lớn hơn hoặc bằng 0");
      return;
    }

    const existingDetail = matrixDetails.find((detail) => {
      if (formMode === "edit" && detail.id === editingDetail?.id) {
        return false;
      }
      return (
        detail.skillId === formData.skillId &&
        detail.levelId === formData.levelId &&
        detail.questionTypeId === formData.questionTypeId &&
        detail.topics?.some((t) => formData.topicIds.includes(t.topicId))
      );
    });

    if (existingDetail) {
      const overlappingTopics = existingDetail.topics
        ?.filter((t) => formData.topicIds.includes(t.topicId))
        .map((t) => t.topicName)
        .join(", ");

      notify.error(
        `Đã tồn tại chi tiết với:\n\n` +
          `- Kỹ năng: ${skills.find((s: any) => s.id === formData.skillId)?.name || "N/A"}\n` +
          `- Chủ đề: ${overlappingTopics}\n` +
          `- Mức độ: ${levels.find((l: any) => l.id === formData.levelId)?.name || "N/A"}\n` +
          `- Loại câu hỏi: ${
            QUESTION_TYPE_DETAILS.find((qt) => qt.id === formData.questionTypeId)?.displayName ||
            QUESTION_TYPE_DETAILS.find((qt) => qt.id === formData.questionTypeId)?.name ||
            "N/A"
          }\n\n` +
          `Vui lòng chỉnh sửa chi tiết hiện có thay vì tạo mới.`
      );
      return;
    }

    let currentTotal = totalQuestions;
    if (formMode === "edit" && editingDetail) {
      currentTotal -= editingDetail.quantity;
    }

    const newTotal = currentTotal + formData.quantity;
    if (newTotal > matrix.totalQuestions) {
      const remaining = matrix.totalQuestions - currentTotal;
      notify.error(
        `Số lượng câu hỏi vượt quá giới hạn!\n\n` +
          `Tổng câu hỏi trong ma trận: ${matrix.totalQuestions}\n` +
          `Đã phân bổ: ${currentTotal}\n` +
          `Còn lại: ${remaining}\n\n` +
          `Bạn chỉ có thể thêm tối đa ${remaining} câu.`
      );
      return;
    }

    setSubmitting(true);
    try {
      const requestData: MatrixDetailRequest = {
        matrixId: matrix.id,
        topicIds: formData.topicIds,
        levelId: formData.levelId,
        questionType: QUESTION_TYPE_DETAILS.find((qt) => qt.id === formData.questionTypeId)?.name ?? null,
        skillId: formData.skillId ?? null,
        quantity: formData.quantity,
      };

      let success = false;

      if (formMode === "create") {
        const created = await createMatrixDetail(requestData);
        success = !!created;
      } else if (editingDetail) {
        const updated = await updateMatrixDetail(editingDetail.id, requestData);
        success = !!updated;
      }

      if (success) {
        notify.success(
          formMode === "create" ? "Tạo chi tiết ma trận thành công" : "Cập nhật chi tiết ma trận thành công"
        );
        setIsFormOpen(false);
        setEditingDetail(null);
        handleRefresh();
      }
    } catch (submitErr) {
      console.error("Error submitting matrix detail:", submitErr);
      notify.error(submitErr instanceof Error ? submitErr.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBatchSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!batchFormData.skillId || batchFormData.skillId === 0) {
      notify.error("Vui lòng chọn kỹ năng");
      return;
    }

    if (batchFormData.selectedTopicIds.length === 0) {
      notify.error("Vui lòng chọn ít nhất một chủ đề");
      return;
    }

    const hasQuantity = Object.values(batchFormData.quantities).some((qty) => qty > 0);
    if (!hasQuantity) {
      notify.error("Vui lòng nhập ít nhất một số lượng câu hỏi");
      return;
    }

    const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
    const isWritingSkill =
      selectedSkill?.name?.toLowerCase().includes("viết") ||
      selectedSkill?.name?.toLowerCase().includes("writing") ||
      batchFormData.skillId === 2;

    let availableQuestionTypes = QUESTION_TYPE_DETAILS.filter((qt) => qt.isActive && !qt.isDeleted);
    if (isWritingSkill) {
      availableQuestionTypes = QUESTION_TYPE_DETAILS.filter(
        (qt) =>
          (qt.displayName || qt.name).toLowerCase().includes("tự luận") ||
          (qt.displayName || qt.name).toLowerCase().includes("tu luan") ||
          (qt.displayName || qt.name).toLowerCase().includes("essay")
      );
    }

    const activeLevels = levels.filter((level: any) => !level.isDeleted && level.isActive);

    const detailsToCreate: MatrixDetailRequest[] = [];
    let totalNewQuestions = 0;

    for (const level of activeLevels) {
      for (const questionType of availableQuestionTypes) {
        const key = `${level.id}-${questionType.id}`;
        const quantity = batchFormData.quantities[key] || 0;
        if (quantity > 0) {
          const existingDetail = matrixDetails.find(
            (detail) =>
              detail.skillId === batchFormData.skillId &&
              detail.levelId === level.id &&
              detail.questionTypeId === questionType.id &&
              detail.topics?.some((t) => batchFormData.selectedTopicIds.includes(t.topicId))
          );

          if (existingDetail) {
            const overlappingTopics = existingDetail.topics
              ?.filter((t) => batchFormData.selectedTopicIds.includes(t.topicId))
              .map((t) => t.topicName)
              .join(", ");
            notify.error(
              `Đã tồn tại chi tiết với:\n\n` +
                `- Kỹ năng: ${skills.find((s: any) => s.id === batchFormData.skillId)?.name || "N/A"}\n` +
                `- Chủ đề: ${overlappingTopics}\n` +
                `- Mức độ: ${level.name}\n` +
                `- Loại câu hỏi: ${questionType.displayName || questionType.name}\n\n` +
                `Vui lòng chỉnh sửa chi tiết hiện có thay vì tạo mới.`
            );
            return;
          }

          detailsToCreate.push({
            matrixId: matrix.id,
            topicIds: batchFormData.selectedTopicIds,
            levelId: level.id,
            questionType: questionType.name,
            skillId: batchFormData.skillId,
            quantity,
          });

          // Số lượng câu hỏi = quantity (KHÔNG nhân với số topics)
          // Vì 1 MatrixDetail với nhiều topics vẫn chỉ có 'quantity' câu hỏi
          totalNewQuestions += quantity;
        }
      }
    }

    const newTotal = totalQuestions + totalNewQuestions;
    if (newTotal > matrix.totalQuestions) {
      const remaining = matrix.totalQuestions - totalQuestions;
      notify.error(
        `Số lượng câu hỏi vượt quá giới hạn!\n\n` +
          `Tổng câu hỏi trong ma trận: ${matrix.totalQuestions}\n` +
          `Đã phân bổ: ${totalQuestions}\n` +
          `Đang thêm: ${totalNewQuestions}\n` +
          `Còn lại: ${remaining}`
      );
      return;
    }

    if (detailsToCreate.length === 0) {
      notify.error("Không có chi tiết nào để tạo");
      return;
    }

    setSubmitting(true);
    let successCount = 0;
    let errorCount = 0;

    for (const detail of detailsToCreate) {
      try {
        const created = await createMatrixDetail(detail);
        if (created) {
          // Mỗi lần tạo thành công = 1 chi tiết (không nhân với số topics)
          successCount += 1;
        } else {
          errorCount += 1;
        }
      } catch (createErr) {
        console.error("Error creating matrix detail:", createErr);
        errorCount += 1;
      }
    }

    if (successCount > 0) {
      notify.success(
        `Đã tạo thành công ${successCount} chi tiết` + (errorCount > 0 ? ` (Gặp lỗi ở ${errorCount} chi tiết)` : "")
      );
      setIsFormOpen(false);
      handleRefresh();
    } else {
      notify.error("Không thể tạo chi tiết ma trận. Vui lòng thử lại.");
    }

    setSubmitting(false);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(0);
  };

  const getSkillName = (skillId: number | null | undefined) => {
    if (!skillId) return "-";
    const skill = skills.find((s: any) => s.id === skillId);
    return skill ? skill.name : `ID: ${skillId}`;
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find((l: any) => l.id === levelId);
    return level ? level.name : `ID: ${levelId}`;
  };

  const getQuestionTypeName = (questionTypeId: number | null | undefined) => {
    if (!questionTypeId) return "-";
    const qt = getQuestionTypeDetailById(questionTypeId);
    return qt ? qt.displayName || qt.name : "Không xác định";
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-5">
          <div className="text-white">
            <h1 className="text-2xl font-semibold">{matrix.name}</h1>
            <p className="text-emerald-100 text-sm mt-1">Chi tiết phân bổ câu hỏi theo chủ đề, kỹ năng và mức độ</p>
          </div>
          <Button
            variant="ghost"
            onClick={onBack}
            className="flex items-center gap-2 text-white hover:bg-emerald-500/60 focus:ring-emerald-300"
          >
            <ChevronLeft className="h-4 w-4" />
            Quay lại
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 border-b border-gray-200 bg-emerald-50 px-6 py-5 md:grid-cols-3">
          <div className="rounded-lg border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-xs text-gray-600">Tổng câu hỏi trong ma trận</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600">{matrix.totalQuestions}</p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-xs text-gray-600">Đã phân bổ</p>
            <p className="mt-1 text-2xl font-semibold text-emerald-600">{totalQuestions}</p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-white p-4 shadow-sm">
            <p className="text-xs text-gray-600">Còn lại</p>
            <p
              className={`mt-1 text-2xl font-semibold ${
                matrix.totalQuestions - totalQuestions === 0 ? "text-emerald-600" : "text-amber-600"
              }`}
            >
              {matrix.totalQuestions - totalQuestions}
            </p>
          </div>
        </div>

        <div className="px-6 py-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 rounded-full border border-emerald-200 bg-white p-1">
                <button
                  onClick={() => setViewMode("list")}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    viewMode === "list" ? "bg-emerald-600 text-white shadow-sm" : "text-gray-600 hover:bg-emerald-50"
                  }`}
                >
                  <List className="h-4 w-4" />
                  Danh sách
                </button>
                <button
                  onClick={() => {
                    if (totalQuestions === matrix.totalQuestions) {
                      setViewMode("matrix");
                    }
                  }}
                  disabled={totalQuestions !== matrix.totalQuestions}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                    viewMode === "matrix"
                      ? "bg-emerald-600 text-white shadow-sm"
                      : totalQuestions !== matrix.totalQuestions
                      ? "text-gray-400 cursor-not-allowed opacity-60"
                      : "text-gray-600 hover:bg-emerald-50"
                  }`}
                  title={
                    totalQuestions !== matrix.totalQuestions
                      ? `Cần phân bổ đủ ${matrix.totalQuestions} câu hỏi mới xem được ma trận. Hiện tại: ${totalQuestions}/${matrix.totalQuestions}`
                      : "Xem ma trận"
                  }
                >
                  <Table className="h-4 w-4" />
                  Ma trận
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                className="flex items-center gap-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-400"
              >
                <RefreshCcw className="h-4 w-4" />
                Làm mới
              </Button>
              <Button
                size="sm"
                onClick={handleCreate}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md"
              >
                <Plus className="h-4 w-4" />
                Thêm chi tiết
              </Button>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <div className="flex items-start justify-between gap-3">
                <p>{error}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearError}
                  className="text-red-600 hover:bg-red-50 focus:ring-red-300"
                >
                  Đóng
                </Button>
              </div>
            </div>
          )}

          {viewMode === "list" ? (
            <div className="mt-5 space-y-5">
              <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-2 text-sm text-gray-600 sm:flex-row sm:items-center">
                  <span>
                    Hiển thị{" "}
                    <strong className="text-gray-900">
                      {pageData
                        ? `${pageData.totalElements === 0 ? 0 : currentPage * pageSize + 1}-${Math.min(
                            (currentPage + 1) * pageSize,
                            pageData.totalElements
                          )}`
                        : "0-0"}
                    </strong>{" "}
                    / {pageData?.totalElements ?? 0}
                  </span>
                  <select
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                    className="w-28 rounded-md border border-gray-300 px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value={5}>5 / trang</option>
                    <option value={10}>10 / trang</option>
                    <option value={20}>20 / trang</option>
                    <option value={50}>50 / trang</option>
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 0}
                    className="flex items-center gap-1 border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-400"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Trước
                  </Button>
                  <div className="flex gap-1">
                    {pageData &&
                      Array.from({ length: Math.min(5, pageData.totalPages) }, (_, i) => {
                        let pageNum: number;
                        if (pageData.totalPages <= 5) {
                          pageNum = i;
                        } else if (currentPage < 3) {
                          pageNum = i;
                        } else if (currentPage > pageData.totalPages - 4) {
                          pageNum = pageData.totalPages - 5 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        return (
                          <Button
                            key={pageNum}
                            variant={currentPage === pageNum ? "primary" : "outline"}
                            size="sm"
                            onClick={() => handlePageChange(pageNum)}
                            className={`min-w-[2.5rem] ${
                              currentPage === pageNum
                                ? "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-400"
                                : "border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-400"
                            }`}
                          >
                            {pageNum + 1}
                          </Button>
                        );
                      })}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={pageData ? currentPage >= pageData.totalPages - 1 : true}
                    className="flex items-center gap-1 border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-400"
                  >
                    Sau
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <Filter className="h-4 w-4 text-emerald-600" />
                  Bộ lọc
                </div>
                <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">Loại câu hỏi</label>
                    <select
                      value={filterQuestionTypeId || ""}
                      onChange={(e) => setFilterQuestionTypeId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Tất cả</option>
                      {QUESTION_TYPE_DETAILS.filter((qt) => qt.isActive && !qt.isDeleted).map((qt) => (
                        <option key={qt.id} value={qt.id}>
                          {qt.displayName || qt.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">Kỹ năng</label>
                    <select
                      value={filterSkillId || ""}
                      onChange={(e) => setFilterSkillId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Tất cả</option>
                      {skills
                        .filter((s: any) => s.status === "active")
                        .map((skill: any) => (
                          <option key={skill.id} value={skill.id}>
                            {skill.name}
                          </option>
                        ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-gray-600">Mức độ</label>
                    <select
                      value={filterLevelId || ""}
                      onChange={(e) => setFilterLevelId(e.target.value ? Number(e.target.value) : undefined)}
                      className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="">Tất cả</option>
                      {levels
                        .filter((level: any) => !level.isDeleted && level.isActive)
                        .map((level: any) => (
                          <option key={level.id} value={level.id}>
                            {level.name}
                          </option>
                        ))}
                    </select>
                  </div>
                </div>
              </div>

              {isLoading ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center text-sm text-gray-500">
                  <div className="animate-pulse">Đang tải dữ liệu…</div>
                </div>
              ) : filteredDetails.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-12 text-center text-sm text-gray-500">
                  <p className="text-base font-medium text-gray-700">Chưa có chi tiết nào</p>
                  <p className="mt-2">
                    {matrixDetails.length > 0
                      ? "Không tìm thấy chi tiết phù hợp với bộ lọc. Hãy thử điều chỉnh lại bộ lọc."
                      : "Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-200">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          STT
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Chủ đề
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Loại câu hỏi
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Kỹ năng
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Mức độ
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Số lượng
                        </th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Thao tác
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredDetails.map((detail, index) => {
                        const typeDetail = getQuestionTypeDetailById(detail.questionTypeId);
                        const label =
                          detail.questionTypeName || typeDetail?.displayName || typeDetail?.name || "Không xác định";
                        const typeKey = (typeDetail?.name || detail.questionTypeName || "").toUpperCase();
                        const isEssay = typeKey.includes("ESSAY") || typeKey.includes("TỰ LUẬN");
                        const badgeClass = isEssay
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-emerald-50 text-emerald-700 border border-emerald-200";

                        return (
                          <tr key={detail.id} className="hover:bg-gray-50">
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                              {currentPage * pageSize + index + 1}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">
                              {detail.topics && detail.topics.length > 0 ? (
                                <div className="flex flex-wrap gap-1">
                                  {detail.topics.map((topic) => (
                                    <span
                                      key={topic.topicId}
                                      className="text-xs rounded px-2 py-0.5 bg-emerald-50 text-emerald-700"
                                    >
                                      {topic.topicName}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                "N/A"
                              )}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${badgeClass}`}
                              >
                                <span className="inline-block h-2 w-2 rounded-full bg-current" />
                                {label}
                              </span>
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {detail.skillName ?? getSkillName(detail.skillId)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                              {getLevelName(detail.levelId)}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-emerald-600">
                              {detail.quantity} câu
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(detail)}
                                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 focus:ring-emerald-400"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(detail.id)}
                                  className="text-red-600 hover:text-red-700 focus:ring-red-400"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              {isLoadingAllDetails ? (
                <div className="rounded-xl bg-gray-100 p-12 text-center text-sm text-gray-500">
                  <div className="animate-pulse">Đang tải ma trận...</div>
                </div>
              ) : allMatrixDetails.length === 0 ? (
                <div className="rounded-xl bg-gray-100 p-12 text-center text-sm text-gray-500">
                  <p className="text-base font-medium text-gray-700">Chưa có chi tiết nào</p>
                  <p className="mt-2">Hãy thêm chi tiết phân bổ câu hỏi cho ma trận này.</p>
                </div>
              ) : (
                <MatrixTableView
                  matrix={matrix}
                  matrixDetails={allMatrixDetails}
                  skills={skills}
                  levels={levels}
                  questionTypes={QUESTION_TYPE_DETAILS}
                  topics={topics}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 p-4">
          <div className="w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <form onSubmit={formMode === "create" ? handleBatchSubmit : handleSubmit}>
              <div className="flex items-center justify-between border-b border-gray-200 bg-emerald-50 px-6 py-4">
                <h3 className="text-base font-semibold text-emerald-900">
                  {formMode === "create" ? "Thêm chi tiết ma trận (nhiều chủ đề)" : "Chỉnh sửa chi tiết"}
                </h3>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="rounded-full p-2 text-emerald-600 transition hover:bg-emerald-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="max-h-[65vh] space-y-4 overflow-y-auto px-6 py-4">
                {formMode === "create" ? (
                  <>
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Kỹ năng <span className="text-red-500">*</span>
                      </label>
                      <select
                        value={batchFormData.skillId || 0}
                        onChange={(e) => {
                          const newSkillId = Number(e.target.value);
                          setBatchFormData({
                            ...batchFormData,
                            skillId: newSkillId,
                            quantities: {},
                          });
                        }}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        required
                      >
                        <option value={0}>Chọn kỹ năng</option>
                        {skills
                          .filter((s: any) => s.status === "active")
                          .map((skill: any) => (
                            <option key={skill.id} value={skill.id}>
                              {skill.name}
                            </option>
                          ))}
                      </select>
                      {(() => {
                        const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                        const isWritingSkill =
                          selectedSkill?.name?.toLowerCase().includes("viết") ||
                          selectedSkill?.name?.toLowerCase().includes("writing") ||
                          batchFormData.skillId === 2;
                        if (isWritingSkill) {
                          return (
                            <p className="mt-1 text-xs text-emerald-600">
                              Kỹ năng "Viết" chỉ hỗ trợ loại câu hỏi "Tự luận"
                            </p>
                          );
                        }
                        return null;
                      })()}
                    </div>

                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Chủ đề <span className="text-red-500">*</span> (Chọn nhiều)
                      </label>
                      <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
                        {topics.filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId)).length === 0 ? (
                          <p className="text-sm text-gray-500">Không có chủ đề nào</p>
                        ) : (
                          topics
                            .filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId))
                            .map((topic: any) => (
                              <label
                                key={topic.id}
                                className="flex items-center gap-2 rounded border border-transparent bg-white p-2 text-sm transition hover:border-emerald-200"
                              >
                                <input
                                  type="checkbox"
                                  checked={batchFormData.selectedTopicIds.includes(topic.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setBatchFormData({
                                        ...batchFormData,
                                        selectedTopicIds: [...batchFormData.selectedTopicIds, topic.id],
                                      });
                                    } else {
                                      setBatchFormData({
                                        ...batchFormData,
                                        selectedTopicIds: batchFormData.selectedTopicIds.filter(
                                          (id) => id !== topic.id
                                        ),
                                      });
                                    }
                                  }}
                                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="flex-1 text-gray-700">{topic.topicName}</span>
                              </label>
                            ))
                        )}
                      </div>
                    </div>

                    {batchFormData.skillId > 0 && batchFormData.selectedTopicIds.length > 0 && (
                      <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                        <p className="text-sm text-emerald-800">
                          <span className="font-semibold">
                            {batchFormData.selectedTopicIds.length} chủ đề được chọn.
                          </span>{" "}
                          Hệ thống sẽ tạo chi tiết cho mỗi chủ đề với thông tin dưới đây.
                        </p>

                        <div className="overflow-x-auto rounded-lg border border-emerald-200 bg-white">
                          <table className="w-full border-collapse text-xs">
                            <thead>
                              <tr className="bg-emerald-100 text-emerald-700">
                                <th className="border border-emerald-200 px-3 py-2 text-left font-semibold">
                                  Loại câu hỏi / Mức độ
                                </th>
                                {levels
                                  .filter((level: any) => !level.isDeleted && level.isActive)
                                  .map((level: any) => (
                                    <th
                                      key={level.id}
                                      colSpan={2}
                                      className="border border-emerald-200 px-3 py-2 text-center"
                                    >
                                      {level.name}
                                    </th>
                                  ))}
                              </tr>
                              <tr className="bg-emerald-50 text-emerald-700">
                                {(() => {
                                  const activeLevels = levels.filter(
                                    (level: any) => !level.isDeleted && level.isActive
                                  );
                                  const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                                  const isWritingSkill =
                                    selectedSkill?.name?.toLowerCase().includes("viết") ||
                                    selectedSkill?.name?.toLowerCase().includes("writing") ||
                                    batchFormData.skillId === 2;

                                  return activeLevels.flatMap((level) => {
                                    if (isWritingSkill) {
                                      return [
                                        <th
                                          key={`${level.id}-tl`}
                                          className="border border-emerald-200 px-2 py-1 text-center"
                                        >
                                          TL
                                        </th>,
                                        <th
                                          key={`${level.id}-empty`}
                                          className="border border-emerald-200 px-2 py-1 text-center text-gray-400"
                                        >
                                          -
                                        </th>,
                                      ];
                                    }
                                    return [
                                      <th
                                        key={`${level.id}-tn`}
                                        className="border border-emerald-200 px-2 py-1 text-center"
                                      >
                                        TN
                                      </th>,
                                      <th
                                        key={`${level.id}-tl`}
                                        className="border border-emerald-200 px-2 py-1 text-center"
                                      >
                                        TL
                                      </th>,
                                    ];
                                  });
                                })()}
                              </tr>
                            </thead>
                            <tbody>
                              {(() => {
                                const selectedSkill = skills.find((s: any) => s.id === batchFormData.skillId);
                                const isWritingSkill =
                                  selectedSkill?.name?.toLowerCase().includes("viết") ||
                                  selectedSkill?.name?.toLowerCase().includes("writing") ||
                                  batchFormData.skillId === 2;
                                const activeLevels = levels.filter((level: any) => !level.isDeleted && level.isActive);
                                const rows = [] as JSX.Element[];

                                if (isWritingSkill) {
                                  const essayType = QUESTION_TYPE_DETAILS.find(
                                    (qt) =>
                                      (qt.displayName || qt.name).toLowerCase().includes("tự luận") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("tu luan") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("essay")
                                  );

                                  if (essayType) {
                                    rows.push(
                                      <tr key="essay" className="hover:bg-emerald-50">
                                        <td className="border border-emerald-200 px-3 py-2 font-medium text-gray-700">
                                          {essayType.displayName || essayType.name}
                                        </td>
                                        {activeLevels.flatMap((level: any) => {
                                          const key = `${level.id}-${essayType.id}`;
                                          return [
                                            <td key={`${level.id}-tl`} className="border border-emerald-200 px-1 py-1">
                                              <Input
                                                type="number"
                                                min={0}
                                                value={batchFormData.quantities[key] || ""}
                                                onChange={(event) => {
                                                  const value =
                                                    event.target.value === "" ? 0 : Number(event.target.value);
                                                  setBatchFormData({
                                                    ...batchFormData,
                                                    quantities: {
                                                      ...batchFormData.quantities,
                                                      [key]: value >= 0 ? value : 0,
                                                    },
                                                  });
                                                }}
                                                className="w-full text-xs text-center"
                                                placeholder="0"
                                              />
                                            </td>,
                                            <td
                                              key={`${level.id}-spacer`}
                                              className="border border-emerald-200 bg-emerald-50"
                                            />,
                                          ];
                                        })}
                                      </tr>
                                    );
                                  }
                                } else {
                                  const multipleChoiceType = QUESTION_TYPE_DETAILS.find(
                                    (qt) =>
                                      (qt.displayName || qt.name).toLowerCase().includes("trắc nghiệm") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("trac nghiem") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("multiple")
                                  );
                                  const essayType = QUESTION_TYPE_DETAILS.find(
                                    (qt) =>
                                      (qt.displayName || qt.name).toLowerCase().includes("tự luận") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("tu luan") ||
                                      (qt.displayName || qt.name).toLowerCase().includes("essay")
                                  );

                                  rows.push(
                                    <tr key="row" className="hover:bg-emerald-50">
                                      <td className="border border-emerald-200 px-3 py-2 font-medium text-gray-700">
                                        Câu hỏi
                                      </td>
                                      {activeLevels.flatMap((level: any) => {
                                        const mcKey = multipleChoiceType ? `${level.id}-${multipleChoiceType.id}` : "";
                                        const essayKey = essayType ? `${level.id}-${essayType.id}` : "";
                                        return [
                                          <td key={`${level.id}-tn`} className="border border-emerald-200 px-1 py-1">
                                            <Input
                                              type="number"
                                              min={0}
                                              value={batchFormData.quantities[mcKey] || ""}
                                              onChange={(event) => {
                                                if (!multipleChoiceType) return;
                                                const value =
                                                  event.target.value === "" ? 0 : Number(event.target.value);
                                                setBatchFormData({
                                                  ...batchFormData,
                                                  quantities: {
                                                    ...batchFormData.quantities,
                                                    [mcKey]: value >= 0 ? value : 0,
                                                  },
                                                });
                                              }}
                                              className="w-full text-xs text-center"
                                              placeholder="0"
                                            />
                                          </td>,
                                          <td key={`${level.id}-tl`} className="border border-emerald-200 px-1 py-1">
                                            <Input
                                              type="number"
                                              min={0}
                                              value={batchFormData.quantities[essayKey] || ""}
                                              onChange={(event) => {
                                                if (!essayType) return;
                                                const value =
                                                  event.target.value === "" ? 0 : Number(event.target.value);
                                                setBatchFormData({
                                                  ...batchFormData,
                                                  quantities: {
                                                    ...batchFormData.quantities,
                                                    [essayKey]: value >= 0 ? value : 0,
                                                  },
                                                });
                                              }}
                                              className="w-full text-xs text-center"
                                              placeholder="0"
                                            />
                                          </td>,
                                        ];
                                      })}
                                    </tr>
                                  );
                                }

                                return rows;
                              })()}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-sm font-medium text-gray-700">
                        Chủ đề <span className="text-red-500">*</span>
                      </label>
                      <div className="max-h-40 space-y-2 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3">
                        {topics.filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId)).length === 0 ? (
                          <p className="text-sm text-gray-500">Không có chủ đề nào</p>
                        ) : (
                          topics
                            .filter((t: any) => Number(t.gradeId) === Number(matrix?.gradeId))
                            .map((topic: any) => (
                              <label
                                key={topic.id}
                                className="flex items-center gap-2 rounded border border-transparent bg-white p-2 text-sm transition hover:border-emerald-200"
                              >
                                <input
                                  type="checkbox"
                                  checked={formData.topicIds.includes(topic.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setFormData({
                                        ...formData,
                                        topicIds: [...formData.topicIds, topic.id],
                                      });
                                    } else {
                                      setFormData({
                                        ...formData,
                                        topicIds: formData.topicIds.filter((id) => id !== topic.id),
                                      });
                                    }
                                  }}
                                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <span className="flex-1 text-gray-700">{topic.topicName}</span>
                              </label>
                            ))
                        )}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Kỹ năng <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.skillId || 0}
                          onChange={(e) => {
                            const newSkillId = Number(e.target.value);
                            setFormData({ ...formData, skillId: newSkillId });
                          }}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          required
                        >
                          <option value={0}>Chọn kỹ năng</option>
                          {skills
                            .filter((s: any) => s.status === "active")
                            .map((skill: any) => (
                              <option key={skill.id} value={skill.id}>
                                {skill.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Loại câu hỏi <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.questionTypeId || 0}
                          onChange={(e) => setFormData({ ...formData, questionTypeId: Number(e.target.value) })}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          required
                        >
                          <option value={0}>Chọn loại câu hỏi</option>
                          {QUESTION_TYPE_DETAILS.filter((qt) => qt.isActive && !qt.isDeleted).map((qt) => (
                            <option key={qt.id} value={qt.id}>
                              {qt.displayName || qt.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Mức độ <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.levelId}
                          onChange={(e) => setFormData({ ...formData, levelId: Number(e.target.value) })}
                          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                          required
                        >
                          <option value={0}>Chọn mức độ</option>
                          {levels
                            .filter((level: any) => !level.isDeleted && level.isActive)
                            .map((level: any) => (
                              <option key={level.id} value={level.id}>
                                {level.name}
                              </option>
                            ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700">
                          Số lượng <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          min={0}
                          value={String(formData.quantity)}
                          onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                          className="w-full text-sm"
                          required
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-gray-200 bg-gray-50 px-6 py-4">
                <Button
                  variant="ghost"
                  onClick={handleCloseForm}
                  disabled={submitting}
                  size="sm"
                  className="text-gray-600 hover:bg-gray-100"
                >
                  Hủy
                </Button>
                <Button type="submit" disabled={submitting} size="sm" className="bg-emerald-600 hover:bg-emerald-700">
                  {submitting ? "Đang lưu…" : formMode === "create" ? "Tạo chi tiết" : "Lưu"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const MatrixDetailsPage: React.FC = () => {
  const { matrixId } = useParams<{ matrixId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { matrix?: MatrixResponse } | undefined;

  const [matrix, setMatrix] = useState<MatrixResponse | null>(state?.matrix ?? null);
  const [loading, setLoading] = useState(!state?.matrix);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!matrixId) {
      setError("Không tìm thấy mã ma trận");
      setLoading(false);
      return;
    }

    if (!matrix) {
      setLoading(true);
      matrixService
        .getMatrix(Number(matrixId))
        .then(setMatrix)
        .catch((err: unknown) => {
          if (err instanceof Error) {
            setError(err.message);
          } else {
            setError("Không thể tải thông tin ma trận");
          }
        })
        .finally(() => setLoading(false));
    }
  }, [matrixId, matrix]);

  const handleBack = () => navigate(-1);

  if (!matrixId) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12 text-center">
        <p className="text-lg font-semibold text-red-600">Không tìm thấy mã ma trận hợp lệ.</p>
        <Button onClick={handleBack} className="mt-4 bg-emerald-600 hover:bg-emerald-700">
          Quay lại
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="text-sm text-gray-500 animate-pulse">Đang tải thông tin ma trận...</div>
      </div>
    );
  }

  if (error || !matrix) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-12 text-center">
        <p className="text-lg font-semibold text-red-600">{error ?? "Không thể tải thông tin ma trận"}</p>
        <Button onClick={handleBack} className="mt-4 bg-emerald-600 hover:bg-emerald-700">
          Quay lại
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <MatrixDetailsContent matrix={matrix} onBack={handleBack} />
    </div>
  );
};

export default MatrixDetailsPage;
