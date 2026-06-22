const Listing = require("../models/listing");
const maptilerClient = require("@maptiler/client");
maptilerClient.config.apiKey = process.env.MAP_TOKEN;


module.exports.index = async (req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", {allListings});
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }

    console.log(listing);
    console.log("Owner:", listing.owner);
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing = async (req, res, next) => {
    try {
        // 1️⃣ Get uploaded image info
        let url = req.file.path;
        let filename = req.file.filename;

         // 2️⃣ Create new listing
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;
        newListing.image = {url, filename};

        // 3️⃣ Geocode the location
        const locationQuery = req.body.listing.location; // e.g., "New York" or "Delhi"
        const geoRes = await maptilerClient.geocoding.forward(locationQuery, { limit: 1 });

        if (geoRes && geoRes.features && geoRes.features.length > 0) {
            const [lng, lat] = geoRes.features[0].geometry.coordinates;
            newListing.geometry = { type: "Point", coordinates: [lng, lat] };
        } else {
            console.warn("⚠️ No geocoding results found for:", locationQuery);
        }

        // 4️⃣ Save and redirect
        await newListing.save();
        req.flash("success", "New Listing Created!");
        res.redirect("/listings");
     } catch (err) {
        next(err);
    }
};

module.exports.renderEditForm = async (req, res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        res.redirect("/listings");
    }

    //for blurry iffect
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", {listing, originalImageUrl});
};

module.exports.updateListing = async (req, res) => {
    let {id} = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    if(typeof req.file != "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let {id} = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted!");
    res.redirect("/listings");
};
