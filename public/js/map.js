const key = mapToken;
const coordinates = JSON.parse(coordinatesString);
const listingTitle = title;
//above three line is access in show.ejs

const attribution = new ol.control.Attribution({ collapsible: false });

//to show map on page
const source = new ol.source.TileJSON({
  url: `https://api.maptiler.com/maps/streets-v2/tiles.json?key=${key}`,
  tileSize: 512,
  crossOrigin: 'anonymous'
});

const map = new ol.Map({
  layers: [new ol.layer.Tile({ source })],
  controls: ol.control.defaults.defaults({ attribution: false }).extend([attribution]),
  target: 'map',
  view: new ol.View({
    center: ol.proj.fromLonLat(coordinates),//to show using cordinates[long, lat] perticular location
    zoom: 9,
  }),
});

//Gecoding
// ✅ Marker feature
const marker = new ol.Feature({
  geometry: new ol.geom.Point(ol.proj.fromLonLat(coordinates)),
});

// Marker style (custom icon)
marker.setStyle(
  new ol.style.Style({
    image: new ol.style.Icon({
      anchor: [0.5, 1],
      src: 'https://img.icons8.com/?size=60&id=59830&format=png',//forv location marker png in map
    }),
  })
);

const vectorSource = new ol.source.Vector({ features: [marker] });
const markerLayer = new ol.layer.Vector({ source: vectorSource });
map.addLayer(markerLayer);

// ✅ Popup element
const popup = document.getElementById('popup');
const overlay = new ol.Overlay({
  element: popup,
  autoPan: {
    animation: { duration: 250 },
  },
});
map.addOverlay(overlay);

// ✅ Add click event
map.on('singleclick', function (evt) {
  const feature = map.forEachFeatureAtPixel(evt.pixel, function (feat) {
    return feat;
  });

  if (feature === marker) {
    const coordinate = feature.getGeometry().getCoordinates();
    overlay.setPosition(coordinate);
    popup.innerHTML = `<h4>${listingTitle}</h4><p>Exact Location will be provided after booking</p>`;
  } else {
    overlay.setPosition(undefined);
  }
});
