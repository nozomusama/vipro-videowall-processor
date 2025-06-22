#pragma once

#include <grpcpp/grpcpp.h>
#include <memory>
#include <thread>

class Engine;
class LayerManager;

class GrpcServer {
public:
    GrpcServer(Engine* engine, LayerManager* layer_manager);
    ~GrpcServer();
    
    void Run();
    void Shutdown();

private:
    Engine* engine_;
    LayerManager* layer_manager_;
    std::unique_ptr<grpc::Server> server_;
    bool running_;
};