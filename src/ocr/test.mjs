import clustering from 'density-clustering';

// ===== FETCH OCR DATA =====
// Make an HTTP request to fetch the OCR detection results from the local backend service
const ocrResponse = await fetch('http://127.0.0.1:8080/result.json');

// Parse the JSON response from the OCR service
const responseJson = await ocrResponse.json();

// Navigate to the extracted data structure: ocrResults[0].prunedResult.dt_polys
// This contains all detected text region polygons as arrays of [x, y] coordinates
const result = responseJson['ocrResults'][0]['prunedResult'];
const polys = result['dt_polys'];

console.log(`\n📊 Total polygons detected: ${polys.length}\n`);

// ===== FEATURE EXTRACTION: CONVERT POLYGONS TO CENTROIDS =====
// Each polygon is a multi-point shape (e.g., [[x1,y1], [x2,y2], [x3,y3], [x4,y4]])
// For clustering, we need single representative points (centroids) for each polygon

// Calculate centroid for each polygon
// Centroid = average position of all corner coordinates
// This gives us a single point per polygon while maintaining position information
const polygonCentroids = polys.map((poly, index) => {
  // Extract all X coordinates and calculate their average
  const xCoords = poly.map(point => point[0]);
  const avgX = xCoords.reduce((sum, x) => sum + x, 0) / xCoords.length;

  // Extract all Y coordinates and calculate their average
  const yCoords = poly.map(point => point[1]);
  const avgY = yCoords.reduce((sum, y) => sum + y, 0) / yCoords.length;

  // Return object with: centroid [x,y], original polygon index for reference
  return {
    centroid: [avgX, avgY],
    polyIndex: index,
    originalPoly: poly
  };
});

// Extract just the centroid coordinates for clustering algorithms
// Format: [[x1, y1], [x2, y2], ...] - this is what clustering algorithms expect
const centroids = polygonCentroids.map(item => item.centroid);

console.log(`✓ Extracted ${centroids.length} polygon centroids for clustering\n`);

// ===== DIAGNOSTIC: ANALYZE DATA STATISTICS =====
console.log('═'.repeat(60));
console.log('DATA STATISTICS & SCALE ANALYSIS');
console.log('═'.repeat(60));

// Find min/max X coordinates to understand horizontal spread
const xCoords = centroids.map(c => c[0]);
const minX = Math.min(...xCoords);
const maxX = Math.max(...xCoords);
const xRange = maxX - minX;

// Find min/max Y coordinates to understand vertical spread
const yCoords = centroids.map(c => c[1]);
const minY = Math.min(...yCoords);
const maxY = Math.max(...yCoords);
const yRange = maxY - minY;

console.log(`X-axis range: ${minX.toFixed(0)} to ${maxX.toFixed(0)} (span: ${xRange.toFixed(0)} pixels)`);
console.log(`Y-axis range: ${minY.toFixed(0)} to ${maxY.toFixed(0)} (span: ${yRange.toFixed(0)} pixels)\n`);

// Calculate average distance between consecutive X-coordinates (helps estimate eps)
// For 4 columns, we'd expect roughly xRange/4 distance between columns
const estimatedColumnSpacing = xRange / 4;
console.log(`Estimated column spacing: ~${estimatedColumnSpacing.toFixed(0)} pixels`);
console.log(`→ For 4 columns, eps should be roughly 10-30% of column spacing`);
console.log(`→ Suggested eps range: ${(estimatedColumnSpacing * 0.1).toFixed(0)} to ${(estimatedColumnSpacing * 0.3).toFixed(0)}\n`);

// ===== HELPER FUNCTION: CLUSTERING WITH CUSTOM PARAMETERS =====
// This function runs clustering and provides detailed diagnostics
function runClusteringTest(algorithm, eps, minPoints, algorithmName) {
  console.log(`\n${'─'.repeat(60)}`);
  console.log(`Testing ${algorithmName}: eps=${eps}, minPoints=${minPoints}`);
  console.log(`${'─'.repeat(60)}`);

  let clusters;
  if (algorithm === 'DBSCAN') {
    const dbscan = new clustering.DBSCAN();
    clusters = dbscan.run(centroids, eps, minPoints);
  } else if (algorithm === 'OPTICS') {
    const optics = new clustering.OPTICS();
    clusters = optics.run(centroids, eps, minPoints);
  }

  // Convert to original polygon indices
  const result = clusters.map(clusterIndices => 
    clusterIndices.map(idx => polygonCentroids[idx].polyIndex)
  );

  console.log(`✓ Found ${result.length} clusters\n`);
  
  // Show cluster composition
  result.forEach((cluster, clusterNum) => {
    // Calculate average X for this cluster
    const clusterXCoords = cluster.map(idx => polygonCentroids[idx].centroid[0]);
    const avgClusterX = clusterXCoords.reduce((a,b) => a+b) / clusterXCoords.length;
    
    console.log(`  Cluster ${clusterNum}: ${cluster.length} polygons | Avg X: ${avgClusterX.toFixed(0)} | Indices: [${cluster.join(', ')}]`);
  });

  // Sort clusters by average X position (left to right)
  const sortedClusters = result
    .map((cluster, idx) => ({
      cluster,
      avgX: cluster.reduce((sum, polyIdx) => sum + polygonCentroids[polyIdx].centroid[0], 0) / cluster.length,
      clusterNum: idx
    }))
    .sort((a, b) => a.avgX - b.avgX)
    .map(item => item.cluster);

  console.log(`\nClusters sorted by X position (left-to-right column order):`);
  sortedClusters.forEach((cluster, colNum) => {
    console.log(`  Column ${colNum}: [${cluster.join(' → ')}]`);
  });

  return { clusters: result, sortedClusters };
}

// ===== TEST MULTIPLE PARAMETER COMBINATIONS =====
console.log('\n' + '═'.repeat(60));
console.log('TESTING MULTIPLE PARAMETER COMBINATIONS');
console.log('═'.repeat(60));

// Test 1: Conservative (small eps, low minPoints) - more clusters
console.log('\n📍 TEST 1: AGGRESSIVE CLUSTERING (Find more clusters)');
const test1DBSCAN = runClusteringTest('DBSCAN', 100, 2, 'DBSCAN');

// Test 2: Moderate (medium eps, medium minPoints)
console.log('\n📍 TEST 2: MODERATE CLUSTERING');
const test2DBSCAN = runClusteringTest('DBSCAN', 150, 3, 'DBSCAN');

// Test 3: Conservative (large eps, high minPoints) - fewer clusters
console.log('\n📍 TEST 3: CONSERVATIVE CLUSTERING (Merge nearby columns)');
const test2OPTICS = runClusteringTest('OPTICS', 200, 4, 'OPTICS');

// Test 4: Very large eps - check if it merges all into one
console.log('\n📍 TEST 4: VERY LOOSE CLUSTERING (Check merge threshold)');
const test3OPTICS = runClusteringTest('OPTICS', 500, 2, 'OPTICS');

// ===== RECOMMENDATION =====
console.log('\n' + '═'.repeat(60));
console.log('RECOMMENDATIONS');
console.log('═'.repeat(60));

console.log(`
🎯 Your document appears to have 4 major columns:
   - Data X-range: ${xRange.toFixed(0)} pixels
   - Expected column width: ~${estimatedColumnSpacing.toFixed(0)} pixels
   
📊 DIAGNOSIS:
   - If eps was too SMALL (like 8), it won't bridge gaps within columns
   - If minPoints was too HIGH, it won't form clusters with few texts
   
✅ SUGGESTED APPROACH:
   1. Start with eps = ${Math.round(estimatedColumnSpacing * 0.15)} to ${Math.round(estimatedColumnSpacing * 0.25)}
   2. Start with minPoints = 2 or 3
   3. Adjust UPWARD if clusters merge incorrectly
   4. Check the "X-axis range" and "column spacing" values above
   
🔍 NEXT STEPS:
   - Run tests 1-4 above and see which gives 4 clusters
   - Use that eps/minPoints combination for final clustering
   - If none work, the issue may be with coordinate scale (very large numbers)
`);

export {
  test1DBSCAN,
  test2DBSCAN,
  test2OPTICS,
  test3OPTICS,
  polygonCentroids,
  centroids
}