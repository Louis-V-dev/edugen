import { useEffect, useState } from "react";
import { Plus, RefreshCcw, Edit, Trash2, X, Search, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "../../../components/common/Button";
import { Input } from "../../../components/common/Input";
import { notify } from "../../../components/common/Toast";
import { useMatrixDetails } from "../../../hooks/useMatrixDetails";
import { useMatrices } from "../../../hooks/useMatrices";
import { useTopics } from "../../../hooks/useTopics";
import { useSkills } from "../../../hooks/useSkills";
import { useLevels } from "../../../hooks/useLevels";
import { QUESTION_TYPE_DETAILS, QUESTION_TYPE_DETAIL_MAP } from "../../../constants/questionTypes";
import type { MatrixDetailResponse, MatrixDetailRequest } from "../../../types";

interface MatrixDetailForm extends MatrixDetailRequest {
  id?: number;
  skillId?: number | null;
  questionTypeId?: number | null;
}

export const MatrixDetailManagement = () => {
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

  const { matrices, fetchMatrices } = useMatrices();
  const { topics, fetchTopics } = useTopics();
  const questionTypes = QUESTION_TYPE_DETAILS;
  const { skills, fetchSkills } = useSkills();
  const { levels, fetchLevels } = useLevels();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [editingDetail, setEditingDetail] = useState<MatrixDetailResponse | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<MatrixDetailForm>({
    matrixId: 0,
    topicIds: [], // Changed from topicId to topicIds
    levelId: 0,
    questionType: "",
    quantity: 0,
    skillId: null,
    questionTypeId: null,
  });
  const [filterMatrixId, setFilterMatrixId] = useState<number>(0);

  // Search and pagination state
  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterTopicId, setFilterTopicId] = useState<number | undefined>(undefined);
  const [filterQuestionType, setFilterQuestionType] = useState<string | undefined>(undefined);
  const [filterSkillId, setFilterSkillId] = useState<number | undefined>(undefined);
  const [filterLevelId, setFilterLevelId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const DEFAULT_SORT = "id,asc";

  useEffect(() => {
    fetchMatrices();
    fetchTopics();
    fetchSkills();
    fetchLevels();
  }, [fetchMatrices, fetchTopics, fetchSkills, fetchLevels]);

  useEffect(() => {
    // Use search with pagination instead of fetchMatrixDetails
    // Note: Backend API doesn't support questionType and skillId filters yet
    // So we only send supported params: keyword, matrixId, topicId, page, size, sort
    searchMatrixDetails({
      keyword: searchKeyword,
      matrixId: filterMatrixId || undefined,
      topicId: filterTopicId,
      page: currentPage,
      size: pageSize,
      sort: DEFAULT_SORT,
    });
  }, [searchMatrixDetails, searchKeyword, filterMatrixId, filterTopicId, currentPage, pageSize]);

  // Client-side filtering for questionType and skillId (since backend doesn't support these filters)
  const clientFilteredDetails = matrixDetails.filter((detail) => {
    // Filter by questionType if selected
    if (filterQuestionType) {
      const detailType = (detail.questionType ?? detail.questionTypeName ?? "").toString();
      if (detailType !== filterQuestionType) {
        return false;
      }
    }
    // Filter by skillId if selected
    if (filterSkillId && detail.skillId !== filterSkillId) {
      return false;
    }
    // Filter by levelId if selected
    if (filterLevelId && detail.levelId !== filterLevelId) {
      return false;
    }
    return true;
  });

  const handleSearch = (keyword: string) => {
    setSearchKeyword(keyword);
    setCurrentPage(0); // Reset to first page on new search
  };

  const handleFilterMatrix = (matrixId: number) => {
    setFilterMatrixId(matrixId);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handleFilterTopic = (topicId: number | undefined) => {
    setFilterTopicId(topicId);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handleFilterQuestionType = (questionType: string | undefined) => {
    setFilterQuestionType(questionType);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handleFilterSkill = (skillId: number | undefined) => {
    setFilterSkillId(skillId);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handleFilterLevel = (levelId: number | undefined) => {
    setFilterLevelId(levelId);
    setCurrentPage(0); // Reset to first page on filter change
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setCurrentPage(0); // Reset to first page on page size change
  };

  const handleRefresh = () => {
    searchMatrixDetails({
      keyword: searchKeyword,
      matrixId: filterMatrixId || undefined,
      topicId: filterTopicId,
      page: currentPage,
      size: pageSize,
      sort: DEFAULT_SORT,
    });
  };

  const handleCreate = () => {
    setFormMode("create");
    setEditingDetail(null);
    setFormData({
      matrixId: filterMatrixId || 0,
      topicIds: [], // Changed from topicId: 0
      levelId: 0,
      questionType: "",
      quantity: 0,
    });
    setIsFormOpen(true);
  };

  const handleEdit = (detail: MatrixDetailResponse) => {
    setFormMode("edit");
    setEditingDetail(detail);
    // Extract topic IDs from topics array
    const topicIds = detail.topics?.map((t) => t.topicId) || [];
    setFormData({
      matrixId: detail.matrixId,
      topicIds: topicIds, // Changed from single topicId to array
      levelId: detail.levelId,
      questionType: (detail.questionType ?? detail.questionTypeName) || "",
      skillId: detail.skillId,
      quantity: detail.quantity,
    } as MatrixDetailForm);
    setIsFormOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa chi tiết ma trận này?")) {
      try {
        await deleteMatrixDetail(id);
        notify.success("Xóa chi tiết ma trận thành công");
      } catch (err) {
        console.error("Error deleting matrix detail:", err);
        notify.error(err instanceof Error ? err.message : "Không thể xóa chi tiết ma trận");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.matrixId === 0) {
      notify.error("Vui lòng chọn ma trận");
      return;
    }

    if (!formData.topicIds || formData.topicIds.length === 0) {
      notify.error("Vui lòng chọn ít nhất một chủ đề");
      return;
    }

    if (formData.levelId === 0) {
      notify.error("Vui lòng chọn mức độ");
      return;
    }

    if (!formData.questionType) {
      notify.error("Vui lòng chọn loại câu hỏi");
      return;
    }

    if (formData.quantity < 0) {
      notify.error("Số lượng phải lớn hơn hoặc bằng 0");
      return;
    }

    setSubmitting(true);
    try {
      const requestData: MatrixDetailRequest = {
        matrixId: formData.matrixId,
        topicIds: formData.topicIds, // Changed from single topicId to array
        levelId: formData.levelId,
        questionType: formData.questionType || null,
        skillId: formData.skillId || null,
        quantity: formData.quantity,
      };

      if (formMode === "create") {
        const created = await createMatrixDetail(requestData);
        if (created) {
          notify.success("Tạo chi tiết ma trận thành công");
          setIsFormOpen(false);
          setEditingDetail(null);
          setFormData({ matrixId: 0, topicIds: [], levelId: 0, quantity: 0 });
        }
      } else if (editingDetail) {
        const updated = await updateMatrixDetail(editingDetail.id, requestData);
        if (updated) {
          notify.success("Cập nhật chi tiết ma trận thành công");
          setIsFormOpen(false);
          setEditingDetail(null);
          setFormData({ matrixId: 0, topicIds: [], levelId: 0, quantity: 0 });
        }
      }
    } catch (err) {
      console.error("Error submitting matrix detail:", err);
      notify.error(err instanceof Error ? err.message : "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  const getMatrixName = (matrixId: number | null | undefined) => {
    const matrix = matrices.find((m) => m.id === matrixId);
    return matrix ? matrix.name : `ID: ${matrixId}`;
  };

  const getLevelName = (levelId: number) => {
    const level = levels.find((l) => l.id === levelId);
    return level ? level.name : `ID: ${levelId}`;
  };

  const getQuestionTypeName = (questionTypeValue: string | null | undefined) => {
    if (!questionTypeValue) return "-";
    const key = questionTypeValue.toUpperCase();
    const detail = QUESTION_TYPE_DETAIL_MAP.get(key);
    return detail ? detail.displayName : key;
  };

  const getSkillName = (skillId: number | null | undefined) => {
    if (!skillId) return "-";
    const skill = skills.find((s) => s.id === skillId);
    return skill ? skill.name : `ID: ${skillId}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Quản lý chi tiết ma trận</h1>
          <p className="mt-2 text-sm text-gray-600">
            Phân bổ số lượng câu hỏi theo chủ đề, mức độ và loại câu hỏi cho từng ma trận
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={handleRefresh} disabled={isLoading} className="flex items-center gap-2">
            <RefreshCcw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Làm mới
          </Button>
          <Button onClick={handleCreate} className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Thêm chi tiết
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p>{error}</p>
          <Button variant="ghost" onClick={clearError} className="mt-2 text-sm">
            Đóng
          </Button>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Tìm kiếm chi tiết ma trận..."
                  value={searchKeyword}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="w-full md:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Ma trận</label>
              <select
                value={filterMatrixId}
                onChange={(e) => handleFilterMatrix(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value={0}>Tất cả ma trận</option>
                {matrices.map((matrix) => (
                  <option key={matrix.id} value={matrix.id}>
                    {matrix.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full md:w-48">
              <label className="block text-sm font-medium text-gray-700 mb-1">Chủ đề</label>
              <select
                value={filterTopicId || ""}
                onChange={(e) => handleFilterTopic(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả chủ đề</option>
                {topics.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.topicName}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-1">Loại câu hỏi</label>
              <select
                value={filterQuestionType || ""}
                onChange={(e) => handleFilterQuestionType(e.target.value ? e.target.value : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả loại câu hỏi</option>
                {questionTypes.map((qt) => (
                  <option key={qt.name} value={qt.name}>
                    {qt.displayName}
                  </option>
                ))}
              </select>
            </div>
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-1">Loại kỹ năng</label>
              <select
                value={filterSkillId || ""}
                onChange={(e) => handleFilterSkill(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả loại kỹ năng</option>
                {skills
                  .filter((s) => s.status === "active")
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="w-full md:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-1">Mức độ</label>
              <select
                value={filterLevelId || ""}
                onChange={(e) => handleFilterLevel(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Tất cả mức độ</option>
                {levels.map((level) => (
                  <option key={level.id} value={level.id}>
                    {level.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng chi tiết</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{pageData?.totalElements || 0}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Hiển thị</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{clientFilteredDetails.length}</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Tổng câu hỏi</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">
            {clientFilteredDetails.reduce((sum, d) => sum + d.quantity, 0)}
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="text-sm text-gray-600">Trang</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {pageData ? `${pageData.page + 1}/${pageData.totalPages}` : "0/0"}
          </div>
        </div>
      </div>

      {/* Matrix Detail List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {isLoading ? (
          <div className="p-8 text-center text-gray-500">
            <div className="animate-pulse">Đang tải...</div>
          </div>
        ) : clientFilteredDetails.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <p className="text-lg font-medium mb-2">Chưa có chi tiết ma trận nào</p>
            <p className="text-sm">Hãy tạo chi tiết ma trận mới hoặc thay đổi bộ lọc.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                {/* ...existing thead... */}
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      STT
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ma trận
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Chủ đề
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Loại câu hỏi
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Kỹ năng
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Mức độ
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Số lượng
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {clientFilteredDetails.map((detail, index) => (
                    <tr key={detail.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {currentPage * pageSize + index + 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getMatrixName(detail.matrixId)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {detail.topics && detail.topics.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {detail.topics.map((topic) => (
                              <span
                                key={topic.topicId}
                                className="inline-block text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded"
                              >
                                {topic.topicName}
                              </span>
                            ))}
                          </div>
                        ) : (
                          "N/A"
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getQuestionTypeName(detail.questionType ?? detail.questionTypeName)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {detail.skillName ?? getSkillName(detail.skillId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {getLevelName(detail.levelId)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {detail.quantity} câu
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(detail)}
                            className="text-blue-600 hover:text-blue-700"
                            title="Chỉnh sửa"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(detail.id)}
                            className="text-red-600 hover:text-red-700"
                            title="Xóa"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {pageData && pageData.totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">
                    Hiển thị {currentPage * pageSize + 1} -{" "}
                    {Math.min((currentPage + 1) * pageSize, pageData.totalElements)} trong tổng số{" "}
                    {pageData.totalElements}
                  </span>
                  <select
                    value={pageSize}
                    onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                    className="px-2 py-1 border border-gray-300 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    className="flex items-center gap-1"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Trước
                  </Button>

                  <div className="flex gap-1">
                    {Array.from({ length: Math.min(5, pageData.totalPages) }, (_, i) => {
                      let pageNum;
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
                          className="min-w-[2.5rem]"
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
                    disabled={currentPage >= pageData.totalPages - 1}
                    className="flex items-center gap-1"
                  >
                    Sau
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div
              className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75"
              onClick={() => setIsFormOpen(false)}
            />

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <form onSubmit={handleSubmit}>
                {/* Header */}
                <div className="bg-gray-50 px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {formMode === "create" ? "Thêm chi tiết ma trận" : "Chỉnh sửa chi tiết ma trận"}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X className="h-6 w-6" />
                  </button>
                </div>

                {/* Body */}
                <div className="px-4 py-3 space-y-3 max-h-[70vh] overflow-y-auto">
                  {/* Step 1: Select Matrix */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Bước 1: Chọn ma trận <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.matrixId}
                      onChange={(e) => setFormData({ ...formData, matrixId: Number(e.target.value) })}
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value={0}>Chọn ma trận</option>
                      {matrices.map((matrix) => (
                        <option key={matrix.id} value={matrix.id}>
                          {matrix.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Step 2: Select Topics */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Bước 2: Chọn các chủ đề <span className="text-red-500">*</span>
                    </label>
                    <div className="border border-gray-300 rounded-lg p-2.5 max-h-36 overflow-y-auto bg-gray-50">
                      {topics.length === 0 ? (
                        <p className="text-sm text-gray-500">Không có chủ đề nào</p>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {topics.map((topic) => (
                            <label
                              key={topic.id}
                              className="flex items-center space-x-2 cursor-pointer hover:bg-white p-1.5 rounded border border-transparent hover:border-blue-200 transition-colors"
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
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                              />
                              <span className="text-xs text-gray-700 flex-1 leading-tight">{topic.topicName}</span>
                            </label>
                          ))}
                        </div>
                      )}
                    </div>
                    {formData.topicIds.length > 0 && (
                      <p className="mt-1 text-xs text-blue-600">✓ Đã chọn {formData.topicIds.length} chủ đề</p>
                    )}
                  </div>

                  {/* Step 3: Select Skill & Question Type */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Bước 3: Chọn kỹ năng</label>
                      <select
                        value={formData.skillId || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, skillId: e.target.value ? Number(e.target.value) : null })
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- Không chọn --</option>
                        {skills.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Loại câu hỏi</label>
                      <select
                        value={(formData as any).questionTypeId || ""}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            questionTypeId: e.target.value ? Number(e.target.value) : null,
                          } as any)
                        }
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">-- Không chọn --</option>
                        {questionTypes.map((qt) => (
                          <option key={qt.id} value={qt.id}>
                            {qt.displayName || qt.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Step 4: Select Level & Quantity */}
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                    <label className="block text-sm font-semibold text-blue-900 mb-2">
                      Bước 4: Chọn mức độ và số lượng câu hỏi <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-blue-700 mb-3">
                      Số lượng này sẽ áp dụng cho <strong>TẤT CẢ {formData.topicIds.length} chủ đề</strong> đã chọn ở
                      trên
                    </p>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Mức độ <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={formData.levelId}
                          onChange={(e) => setFormData({ ...formData, levelId: Number(e.target.value) })}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          required
                        >
                          <option value={0}>Chọn mức độ</option>
                          {levels.map((level) => (
                            <option key={level.id} value={level.id}>
                              {level.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Số lượng câu hỏi <span className="text-red-500">*</span>
                        </label>
                        <Input
                          type="number"
                          value={String(formData.quantity)}
                          onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                          min={0}
                          className="w-full text-sm"
                          placeholder="Ví dụ: 10"
                          required
                        />
                      </div>
                    </div>

                    {formData.topicIds.length > 0 && formData.quantity > 0 && (
                      <div className="mt-3 p-2 bg-white rounded border border-blue-300">
                        <p className="text-xs text-gray-700">
                          <span className="font-semibold text-blue-800">Kết quả:</span> Hệ thống sẽ tạo{" "}
                          <strong>{formData.topicIds.length} bản ghi</strong> (mỗi chủ đề 1 bản ghi), mỗi bản ghi có{" "}
                          <strong>{formData.quantity} câu hỏi</strong>, tổng cộng{" "}
                          <strong className="text-blue-600">
                            {formData.topicIds.length * formData.quantity} câu hỏi
                          </strong>
                          .
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 flex justify-end gap-2">
                  <Button variant="ghost" onClick={() => setIsFormOpen(false)} disabled={submitting}>
                    Hủy
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Đang lưu..." : formMode === "create" ? "Tạo" : "Lưu"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
