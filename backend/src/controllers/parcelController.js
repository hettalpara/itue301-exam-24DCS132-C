function createParcel(req, res) {
  return res.status(501).json({
    message: 'Pending Step 4: Parcel schema and booking persistence not yet implemented.',
  });
}

function getMyParcels(req, res) {
  return res.status(501).json({
    message: 'Pending Step 4: Customer parcel listing not yet implemented.',
  });
}

function cancelParcel(req, res) {
  return res.status(501).json({
    message: 'Pending Step 4: Parcel cancellation logic not yet implemented.',
    parcelId: req.params.id,
  });
}

function updateParcelStatus(req, res) {
  return res.status(501).json({
    message: 'Pending Step 4: Parcel status update logic not yet implemented.',
    parcelId: req.params.id,
  });
}

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
