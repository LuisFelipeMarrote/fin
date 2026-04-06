import InterfaceAdoptionRepository from "../interface_repository/InterfaceAdoptionRepository.js";
import InterfaceFormRequestRepository from "../interface_repository/InterfaceFormRequestRepository.js";
import InterfaceFormResponseRepository from "../interface_repository/InterfaceFormResponseRepository.js";
import InterfaceOwnerRepository from "../interface_repository/InterfaceOwnerRepository.js";
import InterfacePetRepository from "../interface_repository/InterfacePetRepository.js";
import InterfacePhotoRepository from "../interface_repository/InterfacePhotoRepository.js";
import InterfaceUserRepository from "../interface_repository/InterfaceUserRepository.js";

export type RepositoryContainerType = {
    adoption: InterfaceAdoptionRepository;
    owner: InterfaceOwnerRepository;
    pet: InterfacePetRepository;
    user: InterfaceUserRepository;
    form_request: InterfaceFormRequestRepository;
    form_response: InterfaceFormResponseRepository;
    photo: InterfacePhotoRepository;
};
