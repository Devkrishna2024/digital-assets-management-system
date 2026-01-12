import AssetCard from "./AssetCard";
import "./AssetGrid.css";

export default function AssetGrid({ assets, selectedAssets, onSelectAsset }) {
  return (
    <div className="asset-grid">
      {assets.map(asset => (
        <AssetCard 
          key={asset.id} 
          asset={asset}
          isSelected={selectedAssets?.has(asset.id)}
          onSelect={onSelectAsset}
        />
      ))}
    </div>
  );
}
