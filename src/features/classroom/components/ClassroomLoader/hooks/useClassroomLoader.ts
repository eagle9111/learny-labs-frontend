export const useClassroomLoader = (
  customMessage?: string,
  customSubMessage?: string
) => {
  return {
    statusText: customMessage || 'Initializing Connection',
    subText: customSubMessage || 'Reading session documents & preparing persona...',
  };
};
