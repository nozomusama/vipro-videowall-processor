#include "layer_manager.h"
#include <algorithm>

LayerManager::LayerManager() {
}

LayerManager::~LayerManager() {
}

void LayerManager::AddLayer(const LayerData& layer) {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    layers_.push_back(layer);
}

void LayerManager::UpdateLayer(const std::string& layer_id, const LayerData& layer) {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    auto it = std::find_if(layers_.begin(), layers_.end(),
        [&layer_id](const LayerData& l) { return l.layer_id == layer_id; });
    
    if (it != layers_.end()) {
        *it = layer;
    }
}

void LayerManager::RemoveLayer(const std::string& layer_id) {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    layers_.erase(
        std::remove_if(layers_.begin(), layers_.end(),
            [&layer_id](const LayerData& l) { return l.layer_id == layer_id; }),
        layers_.end()
    );
}

std::vector<LayerData> LayerManager::GetActiveLayers(float current_time) const {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    std::vector<LayerData> active_layers;
    
    for (const auto& layer : layers_) {
        if (layer.visible && 
            current_time >= layer.start_time && 
            current_time <= layer.end_time) {
            active_layers.push_back(layer);
        }
    }
    
    // Sort by Z order
    std::sort(active_layers.begin(), active_layers.end(),
        [](const LayerData& a, const LayerData& b) {
            return a.transform.z < b.transform.z;
        });
    
    return active_layers;
}

std::vector<LayerData> LayerManager::GetAllLayers() const {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    return layers_;
}

void LayerManager::Clear() {
    std::lock_guard<std::mutex> lock(layers_mutex_);
    layers_.clear();
}