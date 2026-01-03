import Agent from '../models/Agent.js';
import BlogPost from '../models/BlogPost.js';
import User from '../models/User.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalAgents = await Agent.countDocuments();
    const publicAgents = await Agent.countDocuments({ isPublic: true });
    const totalPosts = await BlogPost.countDocuments({ status: 'published' });

    // Get user's stats
    const userAgents = await Agent.countDocuments({ creator: req.user._id });
    const userAgentExecutions = await Agent.aggregate([
      { $match: { creator: req.user._id } },
      { $group: { _id: null, total: { $sum: '$usage.totalExecutions' } } },
    ]);

    const stats = {
      platform: {
        totalUsers,
        totalAgents,
        publicAgents,
        totalPosts,
      },
      user: {
        agents: userAgents,
        totalExecutions: userAgentExecutions[0]?.total || 0,
      },
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRecentPosts = async (req, res) => {
  try {
    const limit = req.query.limit || 6;
    const posts = await BlogPost.find({ status: 'published' })
      .populate('author', 'name email')
      .sort({ createdAt: -1 })
      .limit(Number(limit));

    res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getCategoryData = async (req, res) => {
  try {
    const categoryData = await Agent.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    const formattedData = categoryData.map((item) => ({
      name: item._id,
      value: item.count,
    }));

    res.status(200).json({
      success: true,
      data: formattedData,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
