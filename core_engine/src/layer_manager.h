#pragma once

#include <vector>
#include <memory>
#include <mutex>
#include <string>

struct LayerData {
    std::string layer_id;
    std::string source_path;
    float start_time;
    float end_time;
    
    struct Transform {
        float x, y, z;
        float scale_x, scale_y, scale_z;
        float rot_x, rot_y, rot_z;
    } transform;
    
    float opacity;
    bool visible;
    std::string blend_mode;
};

class LayerManager {
public:
    LayerManager();
    ~LayerManager();
    
    void AddLayer(const LayerData& layer);
    void UpdateLayer(const std::string& layer_id, const LayerData& layer);
    void RemoveLayer(const std::string& layer_id);
    
    std::vector<LayerData> GetActiveLayers(float current_time) const;
    std::vector<LayerData> GetAllLayers() const;
    
    void Clear();

private:
    mutable std::mutex layers_mutex_;
    std::vector<LayerData> layers_;
};