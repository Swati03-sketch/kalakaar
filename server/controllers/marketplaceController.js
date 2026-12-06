const marketplaceService = require('../services/marketplaceService');

async function getCategories(_req, res, next) {
  try {
    const categories = await marketplaceService.listCategories();
    return res.status(200).json({
      success: true,
      message: 'Categories retrieved successfully',
      data: categories,
      count: categories.length
    });
  } catch (error) {
    return next(error);
  }
}

async function getArtists(req, res, next) {
  try {
    const result = await marketplaceService.listArtists(req.marketplaceFilters);
    const totalPages = Math.ceil(result.total / req.marketplaceFilters.limit);
    return res.status(200).json({
      success: true,
      message: result.total ? 'Artists retrieved successfully' : 'No artists found',
      data: result.artists,
      pagination: {
        total: result.total,
        page: req.marketplaceFilters.page,
        pageSize: req.marketplaceFilters.limit,
        totalPages
      }
    });
  } catch (error) {
    return next(error);
  }
}

async function getArtistById(req, res, next) {
  try {
    const artist = await marketplaceService.getArtistDetails(req.params.artistId);
    if (!artist) {
      return res.status(404).json({ success: false, message: 'Artist not found or not publicly available' });
    }
    return res.status(200).json({ success: true, message: 'Artist retrieved successfully', data: artist });
  } catch (error) {
    return next(error);
  }
}

module.exports = { getCategories, getArtists, getArtistById };
