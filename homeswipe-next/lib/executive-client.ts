export function executiveView():"broker"|"landlord"{return typeof window!=="undefined"&&sessionStorage.getItem("homeswipe-executive-view")==="landlord"?"landlord":"broker";}
export const roleQuery=()=>"?view="+executiveView();
