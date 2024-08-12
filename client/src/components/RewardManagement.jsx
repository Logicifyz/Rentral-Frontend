import React, { useState, useEffect } from "react";
import axios from "axios";

const RewardManagement = () => {
  const [rewards, setRewards] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    pointsRequired: "",
    image: null,
    rewardID: "",
  });
  const [pointsData, setPointsData] = useState({ userID: "", points: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [activeTab, setActiveTab] = useState("rewards");
  const [updateType, setUpdateType] = useState("");

  useEffect(() => {
    fetchRewards();
    fetchRedemptions();
  }, []);

  const fetchRewards = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:3001/reward");
      const rewardsWithImages = response.data.map((reward) => {
        if (reward.image) {
          return {
            ...reward,
            base64Image: reward.image,
          };
        }
        return reward;
      });
      setRewards(rewardsWithImages);
    } catch (error) {
      console.error("Error fetching rewards:", error);
      setMessage({
        type: "error",
        text: "Failed to load rewards. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRedemptions = async () => {
    try {
      setLoading(true);
      const [redemptionsResponse, rewardsResponse] = await Promise.all([
        axios.get("http://localhost:3001/reward/redemptions"),
        axios.get("http://localhost:3001/reward"),
      ]);

      const rewardsMap = rewardsResponse.data.reduce((map, reward) => {
        map[reward.rewardID] = reward.name;
        return map;
      }, {});

      const updatedRedemptions = redemptionsResponse.data.map((redemption) => ({
        ...redemption,
        rewardName: rewardsMap[redemption.rewardID],
      }));

      setRedemptions(updatedRedemptions);
    } catch (error) {
      console.error("Error fetching redemptions:", error);
      setMessage({
        type: "error",
        text: "Failed to load redemptions. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && !file.type.startsWith("image/")) {
      setMessage({ type: "error", text: "Only image files are allowed." });
      return;
    }
    setFormData({ ...formData, image: file });
  };

  const validateFormData = () => {
    if (!formData.name || !formData.description || !formData.pointsRequired) {
      setMessage({
        type: "error",
        text: "All fields except image are required.",
      });
      return false;
    }
    if (isNaN(formData.pointsRequired) || formData.pointsRequired <= 0) {
      setMessage({
        type: "error",
        text: "Points Required must be a positive number.",
      });
      return false;
    }
    return true;
  };

  const handleCreateUpdateReward = async (e) => {
    e.preventDefault();
    if (!validateFormData()) return;

    const form = new FormData();
    Object.keys(formData).forEach((key) => form.append(key, formData[key]));

    try {
      setLoading(true);
      if (formData.rewardID) {
        await axios.put(
          `http://localhost:3001/reward/${formData.rewardID}`,
          form
        );
        setMessage({ type: "success", text: "Reward updated successfully!" });
      } else {
        await axios.post("http://localhost:3001/reward", form);
        setMessage({ type: "success", text: "Reward created successfully!" });
      }
      fetchRewards();
      setFormData({
        name: "",
        description: "",
        pointsRequired: "",
        image: null,
        rewardID: "",
      });
    } catch (error) {
      console.error("Error creating/updating reward:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReward = async (rewardID) => {
    if (!window.confirm("Are you sure you want to delete this reward?")) return;

    try {
      setLoading(true);
      await axios.delete(`http://localhost:3001/reward/${rewardID}`);
      fetchRewards();
      setMessage({ type: "success", text: "Reward deleted successfully!" });
    } catch (error) {
      console.error("Error deleting reward:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePointsChange = (e) => {
    const { name, value } = e.target;
    setPointsData({ ...pointsData, [name]: value });
  };

  const validatePointsData = () => {
    if (!pointsData.userID || !pointsData.points) {
      setMessage({ type: "error", text: "User ID and Points are required." });
      return false;
    }
    if (isNaN(pointsData.points) || pointsData.points < 0) {
      setMessage({ type: "error", text: "Points must be a positive number." });
      return false;
    }
    if (!updateType) {
      setMessage({ type: "error", text: "Please select an action." });
      return false;
    }
    return true;
  };

  const handleUpdatePoints = async (e) => {
    e.preventDefault();
    if (!validatePointsData()) return;

    try {
      setLoading(true);
      const endpoint = "http://localhost:3001/reward/points";
      const payload = {
        userID: pointsData.userID,
        points:
          updateType === "credit"
            ? parseInt(pointsData.points)
            : -parseInt(pointsData.points),
      };
      await axios.post(endpoint, payload);
      setPointsData({ userID: "", points: "" });
      setMessage({
        type: "success",
        text: `User points ${
          updateType === "credit" ? "credited" : "deducted"
        } successfully!`,
      });
    } catch (error) {
      console.error("Error updating points:", error);
      setMessage({
        type: "error",
        text: "An error occurred while processing your request.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditReward = (reward) => {
    setFormData({
      name: reward.name,
      description: reward.description,
      pointsRequired: reward.pointsRequired,
      image: null,
      rewardID: reward.rewardID,
    });
    setActiveTab("create-update");
  };

  const formatDate = (dateString) => {
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="p-6 bg-gray-100">
      <h1 className="text-2xl font-bold text-green-700 mb-4">
        Reward Management
      </h1>

      {message.text && (
        <div
          className={`p-4 mb-6 rounded ${
            message.type === "success"
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="mb-6">
        <div className="flex border-b border-gray-300">
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "rewards"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("rewards")}
          >
            All Rewards
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "create-update"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("create-update")}
          >
            Create/Update Reward
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "redemptions"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("redemptions")}
          >
            Redemptions
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              activeTab === "points"
                ? "border-b-2 border-green-700 text-green-700"
                : "text-gray-600"
            }`}
            onClick={() => setActiveTab("points")}
          >
            Update Points
          </button>
        </div>
      </div>

      {activeTab === "rewards" && (
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center">Loading rewards...</div>
          ) : rewards.length > 0 ? (
            <table className="min-w-full bg-white border border-gray-300">
              <thead>
                <tr>
                  <th className="px-4 py-2 border-b text-left">Name</th>
                  <th className="px-4 py-2 border-b text-left">Description</th>
                  <th className="px-4 py-2 border-b text-left">Points Required</th>
                  <th className="px-4 py-2 border-b text-left">Image</th>
                  <th className="px-4 py-2 border-b text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rewards.map((reward) => (
                  <tr key={reward.rewardID}>
                    <td className="px-4 py-2 border-b">{reward.name}</td>
                    <td className="px-4 py-2 border-b">
                      {reward.description}
                    </td>
                    <td className="px-4 py-2 border-b">
                      {reward.pointsRequired}
                    </td>
                    <td className="px-4 py-2 border-b">
                      {reward.base64Image ? (
                        <img
                          src={reward.base64Image}
                          alt={reward.name}
                          className="h-16 w-16 object-cover"
                        />
                      ) : (
                        "No image"
                      )}
                    </td>
                    <td className="px-4 py-2 border-b">
                      <button
                        className="mr-2 text-blue-600"
                        onClick={() => handleEditReward(reward)}
                      >
                        Edit
                      </button>
                      <button
                        className="text-red-600"
                        onClick={() => handleDeleteReward(reward.rewardID)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center">No rewards found.</div>
          )}
        </div>
      )}

      {activeTab === "create-update" && (
        <form onSubmit={handleCreateUpdateReward} className="max-w-xl mx-auto">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reward Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Points Required
            </label>
            <input
              type="text"
              name="pointsRequired"
              value={formData.pointsRequired}
              onChange={handleInputChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reward Image
            </label>
            <input
              type="file"
              name="image"
              onChange={handleImageChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-green-700 text-white py-2 rounded hover:bg-green-600"
          >
            {formData.rewardID ? "Update Reward" : "Create Reward"}
          </button>
        </form>
      )}

      {activeTab === "redemptions" && (
        <div className="overflow-x-auto">
          {loading ? (
            <div className="text-center">Loading redemptions...</div>
          ) : redemptions.length > 0 ? (
            <table className="min-w-full bg-white border border-gray-300">
              <thead>
                <tr>
                  <th className="px-4 py-2 border-b text-left">User ID</th>
                  <th className="px-4 py-2 border-b text-left">Reward Name</th>
                  <th className="px-4 py-2 border-b text-left">Redemption Date</th>
                </tr>
              </thead>
              <tbody>
                {redemptions.map((redemption) => (
                  <tr key={redemption.redemptionID}>
                    <td className="px-4 py-2 border-b">{redemption.userID}</td>
                    <td className="px-4 py-2 border-b">
                      {redemption.rewardName}
                    </td>
                    <td className="px-4 py-2 border-b">
                      {formatDate(redemption.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center">No redemptions found.</div>
          )}
        </div>
      )}

      {activeTab === "points" && (
        <form onSubmit={handleUpdatePoints} className="max-w-xl mx-auto">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              User ID
            </label>
            <input
              type="text"
              name="userID"
              value={pointsData.userID}
              onChange={handlePointsChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Points
            </label>
            <input
              type="text"
              name="points"
              value={pointsData.points}
              onChange={handlePointsChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Action
            </label>
            <div className="flex">
              <button
                type="button"
                className={`w-full py-2 rounded-l ${
                  updateType === "credit"
                    ? "bg-green-700 text-white"
                    : "bg-gray-300"
                }`}
                onClick={() => setUpdateType("credit")}
              >
                Credit Points
              </button>
              <button
                type="button"
                className={`w-full py-2 rounded-r ${
                  updateType === "deduct"
                    ? "bg-red-700 text-white"
                    : "bg-gray-300"
                }`}
                onClick={() => setUpdateType("deduct")}
              >
                Deduct Points
              </button>
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-green-700 text-white py-2 rounded hover:bg-green-600"
          >
            Update Points
          </button>
        </form>
      )}
    </div>
  );
};

export default RewardManagement;
