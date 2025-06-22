#pragma once

#include <memory>
#include <thread>
#include <atomic>
#include <chrono>
#include <mutex>

class LayerManager;
class Renderer;
class GrpcServer;

class Engine {
public:
    Engine();
    ~Engine();

    bool Initialize(int width, int height);
    void Run();
    void Stop();

    void Play();
    void Pause();
    void Seek(float position);
    
    bool IsPlaying() const { return is_playing_; }
    float GetPlayheadPosition() const { return playhead_position_; }

private:
    void RenderLoop();
    void UpdatePlayhead();

    std::unique_ptr<LayerManager> layer_manager_;
    std::unique_ptr<Renderer> renderer_;
    std::unique_ptr<GrpcServer> grpc_server_;
    
    std::thread render_thread_;
    std::thread grpc_thread_;
    
    std::atomic<bool> running_;
    std::atomic<bool> is_playing_;
    std::atomic<float> playhead_position_;
    
    std::chrono::steady_clock::time_point play_start_time_;
    float play_start_position_;
    
    mutable std::mutex state_mutex_;
    
    int window_width_;
    int window_height_;
};