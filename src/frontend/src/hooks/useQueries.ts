import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { Project, ProjectInput, ProjectComponent, ProjectComponentInput, MaterialListItem, ProjectCosts, User, Role, ProjectId, QuotationMetadata, ClientDetails, CadData } from '../backend';
import { Principal } from '@dfinity/principal';

export function useGetProjects(userId?: Principal) {
  const { actor, isFetching } = useActor();

  return useQuery<Project[]>({
    queryKey: ['projects', userId?.toString()],
    queryFn: async () => {
      if (!actor || !userId) return [];
      return actor.getProjects(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useCreateProject() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ProjectInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createProject(input);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useGetProjectById(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<Project>({
    queryKey: ['project', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) throw new Error('Actor or projectId not available');
      return actor.getProjectById(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useGetComponentsByProject(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<ProjectComponent[]>({
    queryKey: ['components', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) return [];
      return actor.getComponentsByProject(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useAddComponent() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (input: ProjectComponentInput) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addComponent(input);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['components', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['materialList', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projectCost', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
    },
  });
}

export function useGetMaterialList(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<MaterialListItem[]>({
    queryKey: ['materialList', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) return [];
      return actor.getMaterialList(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useGetProjectCost(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<ProjectCosts>({
    queryKey: ['projectCost', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) throw new Error('Actor or projectId not available');
      return actor.getProjectCost(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useGetQuotationMetadata(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<QuotationMetadata | null>({
    queryKey: ['quotationMetadata', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) return null;
      return actor.getQuotationMetadata(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useUpdateQuotationMetadata() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, reference }: { projectId: ProjectId; reference: string | null }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateQuotationMetadata(projectId, reference);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['quotationMetadata', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}

export function useGetClientDetails(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<ClientDetails | null>({
    queryKey: ['clientDetails', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) return null;
      return actor.getClientDetails(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useSaveClientDetails() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, details }: { projectId: ProjectId; details: ClientDetails }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveClientDetails(projectId, details);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['clientDetails', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
    },
  });
}

export function useListUsers() {
  const { actor, isFetching } = useActor();

  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listUsers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAssignUserRole() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ user, role }: { user: Principal; role: Role }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.assignUserRole(user, role);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// CAD Data queries
export function useGetCadData(projectId?: ProjectId) {
  const { actor, isFetching } = useActor();

  return useQuery<CadData | null>({
    queryKey: ['cadData', projectId],
    queryFn: async () => {
      if (!actor || projectId === undefined) return null;
      return actor.getCadData(projectId);
    },
    enabled: !!actor && !isFetching && projectId !== undefined,
  });
}

export function useSaveCadData() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ projectId, cadData }: { projectId: ProjectId; cadData: CadData }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCadData(projectId, cadData);
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['cadData', variables.projectId] });
      queryClient.invalidateQueries({ queryKey: ['project', variables.projectId] });
    },
  });
}
